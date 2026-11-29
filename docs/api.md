# Referensi API

Prefix: `/api/v1`. Respons data menggunakan JSON, kecuali unduhan PDF. Request POST menggunakan `Content-Type: application/json`. Kesalahan API memakai pesan `error`; klien harus memeriksa status HTTP.

## Akses publik

| Metode | Endpoint              | Fungsi                                   |
| ------ | --------------------- | ---------------------------------------- |
| GET    | `/health`             | Kesehatan layanan dan mode runtime       |
| GET    | `/config`             | Konfigurasi publik dan kemampuan runtime |
| GET    | `/catalog`            | Katalog materi dan misi                  |
| GET    | `/certificates/:code` | Verifikasi sertifikat                    |

Konfigurasi Firebase Web App bersifat publik; service account tidak pernah dikirim melalui `/config`.

## Peserta terautentikasi

Gunakan `Authorization: Bearer <Firebase ID token>` pada produksi. Email harus terverifikasi. Mode lokal menggunakan cookie sesi.

| Metode | Endpoint                     | Fungsi                                      |
| ------ | ---------------------------- | ------------------------------------------- |
| GET    | `/progress`                  | Ringkasan dashboard dan progres             |
| POST   | `/attempts/:id`              | Menilai jawaban dan praktik materi/misi     |
| GET    | `/account`                   | Profil dan status misi akhir                |
| POST   | `/account/profile`           | Menyimpan profil/orientasi                  |
| POST   | `/account/final-submissions` | Mengumpulkan bukti PR                       |
| POST   | `/account/certificate`       | Menerbitkan sertifikat jika memenuhi syarat |
| GET    | `/account/certificate/pdf`   | Mengunduh PDF sertifikat milik akun         |

## Reviewer

| Metode | Endpoint                              | Fungsi                       |
| ------ | ------------------------------------- | ---------------------------- |
| GET    | `/reviewer/queue`                     | Antrean pengumpulan          |
| POST   | `/reviewer/learners/:code/assignment` | Penugasan kontribusi         |
| POST   | `/reviewer/learners/:code/decision`   | Keputusan dan catatan review |

Reviewer memerlukan klaim server. Permintaan peserta biasa ditolak. Kode peserta dalam path bukan bukti otorisasi.

## PowerShell lokal

`POST /powershell/start`, `/powershell/command`, dan `/powershell/action` hanya tersedia bila runner lokal diaktifkan. Produksi Cloudflare tidak menyediakan shell ini.

Validasi payload dan transisi status mengikuti implementasi server, bukan parameter bebas dari klien. Pengujian di folder `test/` menjadi contoh request dan skenario kegagalan yang dapat dijalankan.
