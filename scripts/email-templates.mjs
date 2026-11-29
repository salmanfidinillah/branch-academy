// Owner-authenticated template configuration. No emails are sent by this script.
import { createRequire } from 'node:module';
import { writeFile, mkdir } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const cliAuth = require(process.env.FIREBASE_CLI_ROOT + '/lib/auth.js');
const signed = cliAuth.getGlobalDefaultAccount();
if (signed?.user.email !== 'avilabdigital@gmail.com')
  throw new Error('Use the Firebase project owner');
const token = await cliAuth.getAccessToken(signed.tokens.refresh_token, [
  'https://www.googleapis.com/auth/cloud-platform',
]);
const endpoint =
  'https://identitytoolkit.googleapis.com/admin/v2/projects/branch-academy-avilab/config';
const response = await fetch(endpoint, {
  headers: { Authorization: 'Bearer ' + token.access_token },
});
const config = await response.json();
if (!response.ok) throw new Error(config.error?.message);
await mkdir('.cloudflare-secrets', { recursive: true });
await writeFile(
  '.cloudflare-secrets/email-templates-before.json',
  JSON.stringify(config.notification, null, 2),
  { flag: 'wx' },
).catch((e) => {
  if (e.code !== 'EEXIST') throw e;
});
const templates = {
  verifyEmailTemplate: {
    subject: 'Verifikasi email untuk akun Branch Academy',
    title: 'Satu langkah lagi untuk mulai belajar',
    text: 'Konfirmasikan alamat email %EMAIL% agar kamu bisa belajar Git dan GitHub serta menyimpan progres di Branch Academy.',
    button: 'Verifikasi email',
    note: 'Jika kamu tidak membuat akun Branch Academy, abaikan email ini.',
  },
  resetPasswordTemplate: {
    subject: 'Atur ulang kata sandi akun Branch Academy',
    title: 'Atur ulang kata sandimu',
    text: 'Kami menerima permintaan untuk mengatur ulang kata sandi akun Branch Academy dengan alamat %EMAIL%. Gunakan tombol berikut untuk membuat kata sandi baru.',
    button: 'Atur ulang kata sandi',
    note: 'Tidak meminta reset kata sandi? Abaikan email ini. Kata sandimu tidak berubah sampai kamu menyelesaikan proses reset.',
  },
  changeEmailTemplate: {
    subject: 'Alamat email akun Branch Academy telah berubah',
    title: 'Perubahan alamat email akunmu',
    text: 'Alamat email masuk akun Branch Academy telah diubah menjadi %NEW_EMAIL%. Jika perubahan ini bukan kamu yang melakukan, gunakan tautan berikut untuk memulihkan alamat email sebelumnya.',
    button: 'Pulihkan alamat email',
    note: 'Jika kamu sendiri yang mengubah alamat email, tidak ada tindakan lain yang diperlukan.',
  },
  revertSecondFactorAdditionTemplate: {
    subject: 'Verifikasi dua langkah ditambahkan ke Branch Academy',
    title: 'Keamanan akunmu diperbarui',
    text: 'Metode %SECOND_FACTOR% telah ditambahkan untuk verifikasi dua langkah akun Branch Academy. Jika kamu tidak melakukan perubahan ini, gunakan tautan berikut.',
    button: 'Tinjau keamanan akun',
    note: 'Jika kamu menambahkan metode ini sendiri, kamu dapat mengabaikan email ini.',
  },
};
function html(t) {
  return `<div style="margin:0;padding:32px 16px;background:#f4f6fa;font-family:Arial,sans-serif;color:#05192d"><div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e1e3ec;border-radius:16px;overflow:hidden"><div style="padding:24px 28px;background:#05192d;color:#fff;font-size:21px;font-weight:bold">Branch Academy</div><div style="padding:32px 28px"><h1 style="font-size:24px;line-height:1.25;margin:0 0 20px">${t.title}</h1><p style="line-height:1.7;font-size:15px">Halo,</p><p style="line-height:1.7;font-size:15px">${t.text}</p><p style="margin:28px 0"><a href="%LINK%" style="display:inline-block;padding:15px 24px;border-radius:8px;background:#03ef62;color:#05192d;font-weight:bold;text-decoration:none">${t.button}</a></p><p style="font-size:13px;line-height:1.7;color:#5d6a77">Tombol tidak terbuka? Salin tautan ini ke browser:<br><a href="%LINK%" style="color:#1a6fd1;word-break:break-all">%LINK%</a></p><hr style="border:0;border-top:1px solid #e1e3ec;margin:26px 0"><p style="font-size:13px;line-height:1.7;color:#5d6a77">${t.note}</p><p style="font-size:14px;line-height:1.7">Salam,<br><strong>Tim Branch Academy</strong></p></div><div style="padding:18px 28px;background:#f7f7fc;font-size:12px;color:#5d6a77">Belajar Git dan GitHub, satu langkah setiap hari.<br><a href="https://branchacademy.web.id" style="color:#1a6fd1">branchacademy.web.id</a></div></div></div>`;
}
await mkdir('output/email', { recursive: true });
const results = [];
async function patch(mask, body) {
  const r = await fetch(endpoint + '?updateMask=' + encodeURIComponent(mask), {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + token.access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error?.message || 'Template update failed');
  return data;
}
for (const [key, t] of Object.entries(templates)) {
  await writeFile('output/email/' + key + '.html', html(t));
  if (!process.argv.includes('--apply')) continue;
  const base = 'notification.sendEmail.' + key;
  const fields = {
    subject: t.subject,
    senderDisplayName: 'Branch Academy',
    body: html(t),
    bodyFormat: 'HTML',
  };
  try {
    await patch(
      Object.keys(fields)
        .map((f) => base + '.' + f)
        .join(','),
      { notification: { sendEmail: { [key]: fields } } },
    );
    results.push({ template: key, status: 'custom-html' });
  } catch (e) {
    results.push({ template: key, status: 'html-unavailable', reason: e.message });
    try {
      await patch(base + '.subject,' + base + '.senderDisplayName', {
        notification: {
          sendEmail: { [key]: { subject: t.subject, senderDisplayName: 'Branch Academy' } },
        },
      });
      results.push({ template: key, status: 'subject-and-sender-updated' });
    } catch (failure) {
      results.push({ template: key, status: 'metadata-unavailable', reason: failure.message });
    }
  }
}
if (process.argv.includes('--apply')) {
  try {
    await patch('notification.defaultLocale,notification.sendEmail.callbackUri', {
      notification: {
        defaultLocale: 'id',
        sendEmail: { callbackUri: 'https://branchacademy.web.id/__/auth/action' },
      },
    });
    results.push({ locale: 'id', actionUrl: 'https://branchacademy.web.id/__/auth/action' });
  } catch (e) {
    results.push({ status: 'locale-action-unavailable', reason: e.message });
  }
}
const readback = await (
  await fetch(endpoint, { headers: { Authorization: 'Bearer ' + token.access_token } })
).json();
console.log(
  JSON.stringify(
    {
      results,
      locale: readback.notification?.defaultLocale,
      actionUrl: readback.notification?.sendEmail?.callbackUri,
      templates: Object.fromEntries(
        Object.keys(templates).map((k) => [
          k,
          {
            subject: readback.notification?.sendEmail?.[k]?.subject,
            sender: readback.notification?.sendEmail?.[k]?.senderDisplayName,
            customized: readback.notification?.sendEmail?.[k]?.customized,
          },
        ]),
      ),
    },
    null,
    2,
  ),
);
