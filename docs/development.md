# Pengembangan lokal

## Persiapan

Node.js 24+, npm, dan browser modern. Jalankan dari root proyek:

```sh
npm ci
npm run dev
```

Buka `http://127.0.0.1:3000`. Data lokal berada pada `.local/learners.json`; folder ini diabaikan Git. Jangan menggunakan data peserta produksi untuk fixture pengembangan.

## Konfigurasi

`.env.example` adalah referensi, bukan konfigurasi yang otomatis dibaca oleh `npm run dev`. Untuk memuat `.env` secara eksplisit gunakan `node --env-file=.env server/index.js --dev`; pilih variabel sesuai mode yang ingin dijalankan.

| Variabel                   | Kegunaan                                             |
| -------------------------- | ---------------------------------------------------- |
| `PORT`                     | Port Express; default 3000                           |
| `ACADEMY_LOCAL_FILE`       | Lokasi penyimpanan lokal alternatif                  |
| `ACADEMY_LOCAL_REVIEW_KEY` | Kunci akses reviewer lokal                           |
| `ACADEMY_POWERSHELL`       | Isi `1` untuk runner PowerShell lokal                |
| `ACADEMY_MODE`             | Isi `firebase` untuk backend Express dengan Firebase |
| `GOOGLE_CLOUD_PROJECT`     | ID project Firebase/Google Cloud                     |
| `ACADEMY_PUBLIC_ORIGIN`    | Origin publik; HTTPS wajib pada mode Firebase        |
| `FIREBASE_WEB_CONFIG`      | Konfigurasi Firebase Web App dalam JSON              |

Backend Express Firebase menggunakan Application Default Credentials. Worker produksi memakai secret service account tersendiri. Jangan menyimpan kredensial di source atau screenshot.

## Reviewer lokal

Atur `ACADEMY_LOCAL_REVIEW_KEY` sebelum menjalankan server, lalu buka `/reviewer` dan masukkan kunci tersebut. Klaim reviewer produksi dikelola administrator melalui Firebase Admin, bukan melalui UI peserta.

## PowerShell

Siapkan `pwsh` versi 7 dan Git 2.38+ pada PATH. Atur `$env:ACADEMY_POWERSHELL='1'`, lalu jalankan server. Workspace dibuat sementara untuk latihan; jangan membuka mode lokal ini sebagai shell publik.

## Gaya kode

Gunakan indentasi dua spasi, single quote, dan aturan Prettier proyek. Jalankan `npm run format` setelah mengubah source. Pisahkan transport API dari komponen tampilan dan pertahankan logika penilaian di server. Perubahan JSX harus mempertahankan label input, navigasi keyboard, serta tampilan mobile.

## Sertifikat pratinjau

Jalankan `node scripts/certificate-preview.mjs`. PDF contoh tersimpan di `output/pdf/` dan memakai kode pratinjau; proses ini tidak menerbitkan sertifikat atau mengubah progres peserta.

[Pengujian](testing.md) · [Deployment](deployment.md).
