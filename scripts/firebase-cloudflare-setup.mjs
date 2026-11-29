// Run locally using the Firebase CLI's signed-in account. Never prints credentials.
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const cliRoot = process.env.FIREBASE_CLI_ROOT;
if (!cliRoot) throw new Error('Set FIREBASE_CLI_ROOT to the installed firebase-tools directory.');
const auth = require(cliRoot + '/lib/auth.js');
const signed = auth.getGlobalDefaultAccount();
if (signed?.user.email !== 'avilabdigital@gmail.com')
  throw new Error('Use the project owner Firebase account.');
const result = await auth.getAccessToken(signed.tokens.refresh_token, [
  'https://www.googleapis.com/auth/cloud-platform',
]);
const accessToken = result.access_token;
const project = 'branch-academy-avilab';
async function api(url, body, method = 'POST') {
  const response = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(data.error?.message ?? 'Google request failed'), {
      status: response.status,
    });
  return data;
}
const configUrl = `https://identitytoolkit.googleapis.com/admin/v2/projects/${project}/config`;
if (process.argv.includes('--inspect')) {
  const config = await api(configUrl, undefined, 'GET');
  const providers = await api(
    `https://identitytoolkit.googleapis.com/admin/v2/projects/${project}/defaultSupportedIdpConfigs`,
    undefined,
    'GET',
  );
  console.log(
    JSON.stringify({
      domains: config.authorizedDomains,
      email: config.signIn?.email,
      providers: providers.defaultSupportedIdpConfigs?.map((p) => ({
        name: p.name,
        enabled: p.enabled,
      })),
    }),
  );
} else {
  const accountId = 'branch-academy-worker';
  const email = `${accountId}@${project}.iam.gserviceaccount.com`;
  const accountUrl = `https://iam.googleapis.com/v1/projects/${project}/serviceAccounts/${email}`;
  try {
    await api(accountUrl, undefined, 'GET');
  } catch (e) {
    if (e.status !== 404) throw e;
    await api(`https://iam.googleapis.com/v1/projects/${project}/serviceAccounts`, {
      accountId,
      serviceAccount: {
        displayName: 'Branch Academy Cloudflare',
        description: 'Firestore-only runtime identity for Branch Academy Workers',
      },
    });
  }
  const policyUrl = `https://cloudresourcemanager.googleapis.com/v1/projects/${project}`;
  const policy = await api(policyUrl + ':getIamPolicy', {});
  const member = 'serviceAccount:' + email;
  let role = policy.bindings.find((b) => b.role === 'roles/datastore.user' && !b.condition);
  if (!role) {
    role = { role: 'roles/datastore.user', members: [] };
    policy.bindings.push(role);
  }
  if (!role.members.includes(member)) {
    role.members.push(member);
    await api(policyUrl + ':setIamPolicy', { policy });
  }
  await mkdir('.cloudflare-secrets', { recursive: true });
  try {
    await readFile('.cloudflare-secrets/service-account.json');
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    const key = await api(accountUrl + '/keys', {
      privateKeyType: 'TYPE_GOOGLE_CREDENTIALS_FILE',
      keyAlgorithm: 'KEY_ALG_RSA_2048',
    });
    await writeFile(
      '.cloudflare-secrets/service-account.json',
      Buffer.from(key.privateKeyData, 'base64'),
      { mode: 0o600, flag: 'wx' },
    );
  }
  const config = await api(configUrl, undefined, 'GET');
  const domain = 'branch-academy.salmansegaf52.workers.dev';
  if (!config.authorizedDomains?.includes(domain)) {
    await api(
      configUrl + '?updateMask=authorizedDomains',
      { authorizedDomains: [...(config.authorizedDomains ?? []), domain] },
      'PATCH',
    );
  }
  console.log(
    JSON.stringify({
      serviceAccount: email,
      role: 'roles/datastore.user',
      authorizedDomain: domain,
      credentialsSaved: true,
    }),
  );
}
