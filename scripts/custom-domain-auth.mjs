// Owner-authorized domain configuration. Never prints tokens or provider secrets.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const auth = require(process.env.FIREBASE_CLI_ROOT + '/lib/auth.js');
const signed = auth.getGlobalDefaultAccount();
if (signed?.user.email !== 'avilabdigital@gmail.com') throw new Error('Use project owner');
const token = await auth.getAccessToken(signed.tokens.refresh_token, [
  'https://www.googleapis.com/auth/cloud-platform',
]);
async function api(path, method = 'GET', body) {
  const r = await fetch(
    'https://identitytoolkit.googleapis.com/admin/v2/projects/branch-academy-avilab/' + path,
    {
      method,
      headers: {
        Authorization: 'Bearer ' + token.access_token,
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    },
  );
  const data = await r.json();
  if (!r.ok) throw new Error(data.error?.message || 'Configuration failed');
  return data;
}
const cfg = await api('config');
const domains = [
  ...new Set([
    ...(cfg.authorizedDomains || []),
    'branchacademy.web.id',
    'www.branchacademy.web.id',
  ]),
];
if (process.argv.includes('--apply'))
  await api('config?updateMask=authorizedDomains', 'PATCH', { authorizedDomains: domains });
const google = await api('defaultSupportedIdpConfigs/google.com');
console.log(
  JSON.stringify({
    domains: process.argv.includes('--apply') ? domains : cfg.authorizedDomains,
    googleClientId: google.clientId,
    enabled: google.enabled,
  }),
);
