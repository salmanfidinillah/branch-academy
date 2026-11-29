# Deployment Cloudflare dan Firebase

Website utama: [branchacademy.web.id](https://branchacademy.web.id). Dokumen ini merupakan panduan; perintah deployment hanya dijalankan ketika publikasi memang diinginkan.

## Prasyarat

- Project Firebase dengan Authentication dan Firestore di Jakarta.
- Penyedia Google dan email/kata sandi diaktifkan.
- Domain situs terdaftar sebagai authorized domain di Firebase Authentication.
- Service account server memiliki izin Firestore yang diperlukan.
- Akun Cloudflare memiliki akses Worker dan DNS domain.

## Build lokal

```sh
npm ci
npm run build:cloudflare
npm run test:worker
```

Bundle frontend berada di `dist/`; bundle Worker berada di `.cloudflare-build/`. Pemeriksaan Miniflare menjalankan Worker lokal dan tidak memublikasikannya.

## Konfigurasi Worker

`cloudflare.config.ts` mengatur nama Worker, assets SPA, origin, project, dan bindings. Sesuaikan akun dan project untuk instalasi lain. Worker mempertahankan secret `secret_text` yang sudah terpasang saat versi baru diunggah. Untuk instalasi baru, buat `FIREBASE_WEB_CONFIG` dan `FIREBASE_SERVICE_ACCOUNT` sebagai secret Worker sebelum mengaktifkan fitur Firebase. Jangan menyalin nilai secret ke dokumentasi atau issue.

Compatibility date adalah kontrak perilaku runtime, bukan tanggal pembuatan karya. Konfigurasi Worker memakai **29 November 2026**. Miniflare lokal memakai tanggal runtime yang didukung binary terpasang. Rilis 29 November 2026 sudah dikonfirmasi pada Worker live; endpoint health dan catalog merespons 200, sedangkan progress tanpa autentikasi merespons 401.

Setelah pemeriksaan lulus dan publikasi memang diinginkan:

```sh
npm run deploy:cloudflare
```

Perintah itu memperbarui layanan publik dan menjaga binding secret yang ada. Jalankan hanya ketika memang ingin merilis perubahan.

## Domain dan autentikasi

Arahkan domain melalui Cloudflare dan kaitkan custom domain ke Worker. Gunakan `https://branchacademy.web.id` sebagai origin publik. Konfigurasi `authDomain` dan authorized domains harus konsisten. Worker meneruskan `/__/auth/` ke handler Firebase; rute ini diperlukan untuk alur login domain kustom.

Uji login Google, login email, verifikasi, reset kata sandi, keluar/masuk ulang, dan tautan sertifikat setelah perubahan domain. DNS, sertifikat TLS, dan persetujuan OAuth merupakan konfigurasi layanan terpisah dari build frontend.

## Firestore dan email

Aturan `firestore.rules` menolak akses klien langsung; semua operasi peserta berjalan melalui API server. Jangan menerapkan aturan test-mode terbuka.

Firebase menggunakan bahasa Indonesia untuk autentikasi. HTML email kustom masih berupa persiapan lokal karena pembaruan template ditolak oleh layanan (`EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED`). Jangan menyatakan template kustom sudah terkirim sebelum menguji penerimaan email nyata.

[Keamanan](security.md) · [Pemeriksaan rilis](testing.md).

Sumber HTML yang siap ditinjau tersedia di [persiapan template email](email-templates/README.md).
