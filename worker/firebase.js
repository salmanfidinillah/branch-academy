import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from 'jose';

const keys = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
);

export async function verifiedViewer(request, projectId) {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ['RS256'],
      audience: projectId,
      issuer: 'https://securetoken.google.com/' + projectId,
      requiredClaims: ['exp', 'iat', 'auth_time', 'sub'],
    });
    if (
      !payload.sub ||
      payload.sub.length > 128 ||
      payload.email_verified !== true ||
      payload.iat > Date.now() / 1000 ||
      payload.auth_time > Date.now() / 1000
    )
      return null;
    return {
      uid: payload.sub,
      reviewer: payload.reviewer === true,
      name: payload.name,
      email: payload.email,
      photo: payload.picture,
    };
  } catch {
    return null;
  }
}

export function encodeValue(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number')
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeValue) } };
  return {
    mapValue: {
      fields: Object.fromEntries(
        Object.entries(value)
          .filter(([, v]) => v !== undefined)
          .map(([k, v]) => [k, encodeValue(v)]),
      ),
    },
  };
}
export function decodeValue(value) {
  if ('nullValue' in value) return null;
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('arrayValue' in value) return (value.arrayValue.values ?? []).map(decodeValue);
  if ('mapValue' in value)
    return Object.fromEntries(
      Object.entries(value.mapValue.fields ?? {}).map(([k, v]) => [k, decodeValue(v)]),
    );
  if ('timestampValue' in value) return value.timestampValue;
  throw new Error('Unsupported Firestore value');
}
const fields = (record) => encodeValue(record).mapValue.fields;
const record = (doc) => (doc ? decodeValue({ mapValue: { fields: doc.fields ?? {} } }) : undefined);

// Credentials and access tokens live only for this request, never in shared request state.
export function firestoreStore(env, fetcher = fetch) {
  const root = `projects/${env.GOOGLE_CLOUD_PROJECT}/databases/(default)/documents`;
  const base = 'https://firestore.googleapis.com/v1/';
  let accessToken;
  async function token() {
    if (!accessToken)
      accessToken = (async () => {
        const credentials = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
        if (credentials.project_id !== env.GOOGLE_CLOUD_PROJECT)
          throw new Error('Credential project mismatch');
        const key = await importPKCS8(credentials.private_key, 'RS256');
        const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/datastore' })
          .setProtectedHeader({ alg: 'RS256' })
          .setIssuer(credentials.client_email)
          .setAudience('https://oauth2.googleapis.com/token')
          .setIssuedAt()
          .setExpirationTime('5m')
          .sign(key);
        const response = await fetcher('https://oauth2.googleapis.com/token', {
          method: 'POST',
          body: new URLSearchParams({
            grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            assertion,
          }),
        });
        if (!response.ok) throw new Error('Google service authentication failed');
        return (await response.json()).access_token;
      })();
    return accessToken;
  }
  async function call(path, body, method = 'POST') {
    const response = await fetcher(base + path, {
      method,
      headers: { Authorization: 'Bearer ' + (await token()), 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (response.status === 404) return null;
    const data = await response.json();
    if (!response.ok)
      throw Object.assign(new Error('Firestore request failed'), { code: data.error?.status });
    return data;
  }
  async function search(field, value, limit) {
    const results = await call(root + ':runQuery', {
      structuredQuery: {
        from: [{ collectionId: 'academyLearners' }],
        where: {
          fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: encodeValue(value) },
        },
        limit,
      },
    });
    return (results ?? [])
      .filter((x) => x.document)
      .map(({ document }) => ({ uid: document.name.split('/').at(-1), record: record(document) }));
  }
  return {
    async get(uid) {
      return record(
        await call(root + '/academyLearners/' + encodeURIComponent(uid), undefined, 'GET'),
      );
    },
    async find(field, value) {
      return (await search(field, value, 1))[0];
    },
    list(field, value) {
      return search(field, value, 50);
    },
    async update(uid, apply) {
      const name = root + '/academyLearners/' + encodeURIComponent(uid);
      // updateTime/existence preconditions implement optimistic concurrency. A conflict reruns the transform.
      for (let attempt = 0; attempt < 5; attempt++) {
        const current = await call(name, undefined, 'GET');
        const result = apply(record(current));
        try {
          await call(root + ':commit', {
            writes: [
              {
                update: { name, fields: fields(result.record) },
                currentDocument: current ? { updateTime: current.updateTime } : { exists: false },
              },
            ],
          });
          return result;
        } catch (error) {
          if (
            !['FAILED_PRECONDITION', 'ABORTED', 'ALREADY_EXISTS'].includes(error.code) ||
            attempt === 4
          )
            throw error;
        }
      }
    },
  };
}
