# Database Branch Academy

Update: aplikasi sudah dideploy ke [Cloudflare Workers](https://branch-academy.salmansegaf52.workers.dev), memakai database ini. Login Firebase serta koneksi backend sudah dikonfigurasi dan diuji. Lihat [CLOUDFLARE-DEPLOYMENT.md](./CLOUDFLARE-DEPLOYMENT.md) untuk status terbaru. Bagian Sumopod di bawah merupakan alternatif jika nanti berpindah ke VPS.

## Target

- Project: `branch-academy-avilab` (Branch Academy)
- Project number: `693577010145`
- Database: `(default)`
- Lokasi: Jakarta, `asia-southeast2`
- Edition/mode: Standard, Firestore Native
- Database menggunakan free tier; billing project belum diaktifkan.

[Buka database di Firebase Console](https://console.firebase.google.com/project/branch-academy-avilab/firestore)

## Hasil deploy dan verifikasi

Database dibuat pada 12 November 2026. Deploy Firestore selesai dengan status `success` (job `1794465724370`). Metadata cloud mengonfirmasi lokasi `asia-southeast2`, edition `STANDARD`, dan `freeTier: true`. Rules aktif yang dibaca kembali dari Firebase sesuai dengan `firestore.rules` lokal. Uji REST tanpa autentikasi untuk membaca dan menulis dokumen sama-sama ditolak dengan HTTP `403 PERMISSION_DENIED`; dokumen uji tidak terbentuk.

Koneksi backend dari VPS belum diuji karena aplikasi dan kredensial VPS belum dipasang.

## Konfigurasi di repository

`.firebaserc` menunjuk project di atas. `firebase.json` menentukan database, lokasi, rules, dan berkas indeks. `firestore.rules` menolak seluruh akses langsung dari client. API aplikasi mengakses Firestore menggunakan Firebase Admin SDK dan memeriksa identitas serta izin pengguna di server.

Data pelajar disimpan oleh `server/store.js` di `academyLearners/{uid}`. Koleksi dan dokumen terbentuk ketika aplikasi pertama kali menyimpan progres; tidak perlu memasukkan akun atau progres contoh. Pencarian kode reviewer, status tugas, dan kode sertifikat saat ini memakai filter satu field. Indeks otomatis Standard sudah mencakupnya; `firestore.indexes.json` belum memerlukan composite index atau pengecualian field.

## Deploy ulang aturan dan indeks

Jalankan dari folder aplikasi dengan akun Firebase yang berwenang:

```sh
npx -y firebase-tools@latest deploy --only firestore --project branch-academy-avilab
```

Periksa database:

```sh
npx -y firebase-tools@latest firestore:databases:get '(default)' --project branch-academy-avilab
```

## Tahap berikutnya: Sumopod VPS

Deploy database belum menjalankan aplikasi di VPS. Saat menyiapkan VPS, gunakan Node.js 24+, `ACADEMY_MODE=firebase`, `GOOGLE_CLOUD_PROJECT=branch-academy-avilab`, origin HTTPS publik, dan konfigurasi Firebase Web App pada `FIREBASE_WEB_CONFIG`. Siapkan Firebase Authentication untuk metode login aplikasi serta authorized domain yang sesuai.

Backend memakai Application Default Credentials (`applicationDefault()`). VPS membutuhkan identitas layanan Google yang memiliki izin Firestore, misalnya peran `roles/datastore.user`. Jika memakai berkas kredensial layanan, simpan hanya di server dan arahkan `GOOGLE_APPLICATION_CREDENTIALS` ke lokasinya. Konfigurasi Firebase Web App tidak menggantikan kredensial backend tersebut. Kredensial VPS dan integrasi login belum disiapkan dalam tahap deploy database ini.

Rujukan: [Indeks Firestore](https://firebase.google.com/docs/firestore/query-data/index-overview), [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup).
