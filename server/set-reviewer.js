// Memberi atau mencabut klaim reviewer pada akun Firebase.
// Pemakaian: GOOGLE_CLOUD_PROJECT=id-proyek npm run reviewer -- email@contoh.com [--cabut]
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const [email, option] = process.argv.slice(2);
const projectId = process.env.GOOGLE_CLOUD_PROJECT;
if (!email || !projectId) {
  console.error(
    'Pemakaian: GOOGLE_CLOUD_PROJECT=id-proyek npm run reviewer -- email@contoh.com [--cabut]',
  );
  process.exit(1);
}

const auth = getAuth(initializeApp({ credential: applicationDefault(), projectId }));
try {
  const user = await auth.getUserByEmail(email);
  const reviewer = option !== '--cabut';
  await auth.setCustomUserClaims(user.uid, { ...user.customClaims, reviewer });
  console.log(
    (reviewer ? 'Reviewer aktif untuk ' : 'Klaim reviewer dicabut dari ') +
      email +
      '. Minta pengguna keluar lalu masuk lagi.',
  );
} catch (error) {
  console.error('Gagal:', error.code ?? error.message);
  process.exit(1);
}
