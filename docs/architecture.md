# Arsitektur dan model data

![Arsitektur sistem](diagrams/architecture.svg)

## Produksi

Cloudflare menyajikan bundle React dan menangani `/api/v1`. Firebase Authentication menerbitkan ID token; klien mengirim token Bearer ke Worker. Worker memvalidasi token sebelum memproses data peserta di Firestore Jakarta. Kredensial service account hanya berada di secret server.

Firestore Security Rules menolak akses langsung dari SDK klien. Otorisasi server tetap wajib karena service account memiliki hak akses melalui IAM. Penilaian materi menggunakan logika bersama dan replay tindakan, bukan menerima XP dari browser. Pembaruan menggunakan kontrol konkurensi agar pengiriman ulang tidak menggandakan penghargaan.

Renderer PDF memakai data sertifikat yang diterbitkan server dan menambahkan QR menuju halaman verifikasi publik. Jalur `/__/auth/` meneruskan handler autentikasi Firebase untuk domain kustom.

## Pengembangan lokal

Express menyajikan Vite saat pengembangan dan menggunakan penyimpanan JSON. Cookie lokal menandai sesi latihan. Mode ini bukan pengganti autentikasi produksi. PowerShell opsional menjalankan Git pada workspace sementara yang terpisah per latihan.

## Model data logis

| Data       | Isi utama                                         | Akses                               |
| ---------- | ------------------------------------------------- | ----------------------------------- |
| Peserta    | Identitas, profil, orientasi, progres, XP, streak | Pemilik melalui API                 |
| Percobaan  | Jawaban dan tindakan workspace yang dinilai       | Pemilik melalui API                 |
| Misi akhir | Penugasan, URL PR, status dan keputusan           | Pemilik dan reviewer                |
| Sertifikat | Nama, kode unik, waktu lulus/terbit dan bukti     | Pemilik; verifikasi terbatas publik |

Data progres tersimpan sebagai rekaman peserta; tabel ini menjelaskan domain logis, bukan menjanjikan koleksi terpisah untuk setiap baris. Implementasi penyimpanan: `server/store.js` dan `worker/firebase.js`.

## Batas modul

- `src/lib/api.js`: transport HTTP dan penanganan kesalahan jaringan.
- `src/components/page-feedback.jsx`: tampilan loading dan kesalahan.
- `server/academy.js`: katalog dan penilaian belajar.
- `server/final-routes.js`: endpoint alur misi akhir untuk Express.
- `shared/`: kontrak dan logika lintas runtime.
- `worker/`: autentikasi, penyimpanan, routing, dan PDF pada Cloudflare.

[API](api.md) · [Keamanan](security.md).
