# Branch Academy di Cloudflare

Website utama: https://branchacademy.web.id

Alamat cadangan: https://branch-academy.salmansegaf52.workers.dev

Revisi audit terbaru: deployment `180d0eaa888b463a880e3554897e94c0`. Horizon berada di kolom kanan footer, GitHub dekat huruf n dan dimiringkan 28 derajat, header keamanan halaman ditambahkan. Hasil lengkap, batas pengujian, dan perkiraan nilai menurut rubrik tersedia di [AUDIT-2026-11-13.md](./AUDIT-2026-11-13.md).

## Revisi hero, footer, dan email — 13 November 2026

- Deployment terbaru: `842fc6e6e949483bb580593a225c6a0b`. Hero hanya menampilkan GitHub dekat judul; Git dan Copilot dipindah ke bagian kurikulum/cara belajar. Animasi halus dan dukungan reduced motion tetap tersedia.
- Footer memiliki tautan GitHub `https://github.com/salmanfidinillah/cyber`, LinkedIn `https://www.linkedin.com/in/salman-fidinillah/`, serta “Presented by” di atas logo Horizon. Lingkaran oranye dan warna huruf asli Horizon dipertahankan; bagian luar lingkaran transparan. Aset web dioptimalkan menjadi WebP.
- Pemeriksaan landing live pada 320, 390, 768, dan 1024 piksel tidak menunjukkan overflow horizontal. Tes Node: 40 lulus, 2 dilewati; build berhasil.
- Default bahasa template email Firebase berhasil diubah ke `id` lewat konsol, lalu diverifikasi melalui API. SDK juga memakai `auth.languageCode = 'id'`.
- Template khusus belum bisa diterapkan. API menolak dengan `EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED`, dan konsol menampilkan “Email template updates are currently unavailable for this project.” Isi HTML, subjek khusus, nama pengirim, dan custom action URL belum berubah. File HTML siap pakai beserta keterangannya ada di `output/email/`. Tidak ada perubahan SMTP atau pengiriman email pribadi selama pengerjaan.
- Pratinjau sertifikat Salman Fidinillah memakai renderer produksi, tersedia di `output/pdf/` dalam PDF, PNG, dan JPG; kode `BA-PRATINJAU-SALMAN-2026` tidak diterbitkan ke database.

## Pembaruan domain dan ilustrasi hero

- Upload kode `91201ac5f6b54ec79bc3fbc55f449185`: logo transparan tersebar; konfigurasi Firebase Web dipulihkan sebagai secret Worker setelah upload dan diuji ulang.
- Zone `777a71525cbcd588e55581e0da98c876` aktif. Nameserver: `ignacio.ns.cloudflare.com`, `sunny.ns.cloudflare.com`. Domain apex dan `www` terpasang pada Worker. Sertifikat TLS apex dan wildcard berstatus aktif.
- `www` dialihkan 308 ke apex. Semua permintaan masuk Worker dahulu; aset tetap dilayani binding ASSETS.
- Firebase mengizinkan apex/www. OAuth Google memiliki origin `https://branchacademy.web.id` dan callback `https://branchacademy.web.id/__/auth/handler`; pengaturan tersimpan di Google Cloud.
- Pada domain utama, `/api/v1/config` mengembalikan `authDomain: branchacademy.web.id`. `/__/auth/*` mem-proxy helper Firebase resmi untuk GET/POST. Host upstream tetap, cookie dan Authorization aplikasi tidak diteruskan. Alamat workers.dev mempertahankan domain auth bawaan.
- Build dan runtime checks lulus, termasuk domain auth, redirect canonical, dan pembatasan metode proxy. 50 pemeriksaan live lulus pada masing-masing domain utama dan workers.dev. Untuk domain utama, tes memakai IP hasil DNS publik sambil cache resolver Windows masih gagal; validasi TLS tetap aktif. Login popup Google lengkap pada domain baru belum diverifikasi di browser karena propagasi DNS jaringan lokal.
- PowerShell asli tetap hanya tersedia pada backend Windows lokal. Versi Cloudflare menggunakan latihan Git simulasi tanpa menambah server berbayar.

Deployment diperbarui lewat plugin Cloudflare pada 12 November 2026. Worker bernama `branch-academy` pada akun `735b5e573f2b4e1715f3a4e15703b419`, deployment ID `38ed1436530f449ba064bcfd4f688ea8`.

Revisi: materi wajib login, CTA hero menuju login/dashboard, onboarding selesai di dashboard, profil memakai bio, teks versi footer dihapus, dan logo Git/GitHub/Copilot ditambahkan pada hero.

## Arsitektur

- React/Vite dilayani sebagai Workers Static Assets. Navigasi aplikasi memakai fallback SPA; `/api/*` selalu masuk Worker, termasuk navigasi browser yang meminta HTML.
- `worker/index.js` menyediakan API dengan kontrak yang sama seperti backend Node. Penilaian materi dan alur misi/reviewer memakai kode domain yang sama di `server/academy.js` dan `server/final.js`.
- Login memakai Firebase Authentication project `branch-academy-avilab`. Email/Password dan Google sudah aktif. Hostname Workers sudah ditambahkan ke Authorized Domains.
- Token Firebase diverifikasi dengan `jose`, kunci publik Google, algoritma RS256, audience dan issuer project, waktu kedaluwarsa, serta email terverifikasi. Klaim `reviewer` diperiksa di server.
- Firestore Standard `(default)` tetap di Jakarta. `worker/firebase.js` mengakses REST API memakai akun layanan `branch-academy-worker@branch-academy-avilab.iam.gserviceaccount.com` dengan peran `roles/datastore.user`. Update memakai precondition `updateTime`/`exists` dan mengulang operasi ketika konflik, sehingga kelulusan serentak tidak menggandakan XP.
- Kredensial layanan berada di secret Worker `FIREBASE_SERVICE_ACCOUNT`. Salinan lokal untuk deploy ulang disimpan di `.cloudflare-secrets/`, yang diabaikan Git dan tidak termasuk aset publik. Akun runtime tidak diberi izin administrator Firebase Authentication.
- PDF tetap dibuat di server dengan layout sertifikat yang sama. Versi Worker mendaftarkan font standar dan menggambar QR sebagai vektor agar tidak memerlukan browser Web Worker untuk decoding PNG.
- Placement Worker diarahkan ke `gcp:asia-southeast2`. Logs dan traces diaktifkan. Tidak ada upgrade paket Cloudflare atau aktivasi billing Google dalam proses ini.

## Verifikasi

- Build frontend dan bundel Worker berhasil.
- Tes Node: 40 lulus, 2 tes PowerShell lokal dilewati.
- Uji runtime Miniflare: health, katalog, penolakan akses tanpa login, reviewer, API 404, dan PDF berhasil. Binary workerd lokal mendukung tanggal sampai `2026-09-30`, sehingga pemeriksaan lokal memakai tanggal tersebut. Deployment nyata memakai `2026-11-12` dan sudah diuji langsung.
- Uji live: 50 pemeriksaan berhasil menggunakan akun Firebase sementara. Email/password login, penolakan email belum terverifikasi, onboarding, bio, penolakan preview anonim, seluruh 18 materi dan 5 misi, kelulusan bersamaan tanpa XP ganda, revisi reviewer, persetujuan, 800 XP, PDF, dan verifikasi publik berhasil.
- Akun uji dan dokumen progresnya dihapus setelah pengujian; tidak ada sertifikat contoh yang ditinggalkan di database.
- Browser: logo hero tampil, CTA utama membuka form login dengan tujuan dashboard, dan akses langsung materi pertama dialihkan ke login. Teks versi footer sudah dihapus.
- Google Sign-In telah diaktifkan dan domain diizinkan. Interaksi popup Google serta pengiriman email verifikasi/reset ke kotak masuk pribadi belum diuji otomatis.
- Audit npm setelah pembaruan dependensi pengembangan: 0 kerentanan dilaporkan.

## Build dan deploy ulang

Dari folder aplikasi dengan Node.js 24+:

```sh
npm ci
npm run build:cloudflare
npm run test:worker
npm test
```

Deployment pertama memakai konektor/plugin Cloudflare. Untuk deploy ulang melalui CLI, login CLI `cf` pada akun yang sama, lalu:

```sh
npx cf auth login
npx cf deploy --prebuilt --dry-run --secrets-file .cloudflare-secrets/deploy-secrets.json
npm run deploy:cloudflare
```

File secret lokal dibutuhkan untuk perintah tersebut. Jangan mengunggah folder `.cloudflare-secrets/`, `.cloudflare-build/`, atau source backend sebagai direktori aset website. Aset publik hanya berasal dari `dist/`.

`cloudflare.config.ts` menyimpan target akun, konfigurasi SPA, placement, observability, dan deklarasi binding. `scripts/cloudflare-build-output.mjs` membuat Build Output yang diverifikasi CLI. Jalankan build sebelum deploy agar memakai source terbaru.

Jika ingin mengulangi pengujian live yang membuat akun sementara, gunakan `scripts/cloudflare-live-check.mjs` dengan `FIREBASE_CLI_ROOT` menunjuk instalasi Firebase CLI yang login sebagai pemilik project. Script membersihkan akun dan dokumennya di blok `finally`.

## Batas operasional

Deploy ini memakai alamat HTTPS `workers.dev`. Domain sendiri belum dipasang. Mode PowerShell asli tetap khusus komputer lokal; aplikasi cloud memakai simulator Git. Review bukti PR GitHub dilakukan manual oleh reviewer. Batas request dan CPU paket Workers Free tetap berlaku; keberhasilan uji ini bukan pengujian beban produksi.

Untuk menjadikan akun sungguhan sebagai reviewer, daftar dulu di website lalu berikan klaim reviewer menggunakan akun administrator project; akun runtime Worker sengaja tidak punya izin mengubah hak reviewer.
