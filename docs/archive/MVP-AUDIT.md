# Audit MVP Branch Academy

Tanggal: 11 November 2026 (WIB).

Status: alur MVP lokal yang diuji siap untuk demo. Source dan build terbaru berada di folder ini. Preview utama: http://127.0.0.1:4317/.

## Temuan dan perbaikan

| Temuan | Perbaikan | Lokasi |
| --- | --- | --- |
| Jawaban kuis dan repo simulator hilang saat reload | Draft berversi, terpisah per siswa dan materi; validasi sebelum pemulihan; hapus setelah lulus. Nilai dan XP tetap dinilai server. | `src/drafts.js`, `src/workspace.jsx` |
| Akses localStorage yang ditolak dapat menjatuhkan sidebar | Akses storage dibungkus penanganan kegagalan. Latihan tetap bekerja dan memberi pemberitahuan bila draft tidak tersimpan. | `src/storage.js`, `src/shell.jsx` |
| Tujuan latihan dan tahap praktik terlepas saat login/verifikasi/onboarding | Tujuan internal diteruskan sepanjang alur, termasuk anchor tahap. Redirect eksternal dan tujuan autentikasi berulang ditolak. | `shared/navigation.js`, `src/app.jsx`, `src/auth.jsx`, `src/onboarding.jsx` |
| Respons pemuatan akun lama berpotensi menimpa akun baru | Guard generasi autentikasi mengabaikan respons yang sudah tidak sesuai sesi aktif. | `src/app.jsx` |
| Grafik mengandalkan urutan properti objek | Hitung posisi dari hubungan parent. Materi M07 tetap benar saat commit anak muncul lebih dulu dalam data. | `shared/graph.js`, `src/workspace.jsx` |
| Tombol perintah M14 menyarankan branch `fix/issue-template` | Gunakan `fix/readme`; branch template hanya untuk MC04. | `src/workspace.jsx` |
| Error render dapat meninggalkan halaman kosong; permintaan bisa menggantung | Error boundary dengan pemulihan ke beranda, batas waktu API 30 detik, dan pesan koneksi yang dapat ditindaklanjuti. | `src/app.jsx` |
| Perubahan dari reviewer tidak tersedia tanpa reload halaman penuh | Tombol perbarui status memuat ulang akun dan progres di Misi Akhir dan Sertifikat. | `src/account.jsx`, `src/app.jsx` |
| Dua dev server bentrok pada WebSocket Vite port 24678 | WebSocket mengikuti server HTTP masing-masing. Shutdown juga menutup Vite. | `server/index.js`, `test/dev-server.test.js` |
| Editor simulator dapat tertutup meski batas 80 aksi menolak simpan | Dispatch mengembalikan kegagalan agar editor tetap terbuka. | `src/workspace.jsx` |

Konfigurasi WebSocket mengikuti [`server.ws.server` pada dokumentasi resmi Vite](https://vite.dev/config/server-options#server-ws), sesuai tipe API Vite 8.3.7 yang terpasang.

## Bukti verifikasi

- **62 tes lulus, 0 gagal, 0 dilewati** dengan `ACADEMY_TEST_POWERSHELL=1 npm test`. Di PowerShell: `$env:ACADEMY_TEST_POWERSHELL = '1'; npm test`.
- Seluruh **18 materi dan 5 misi** selesai dengan simulator dan dengan PowerShell/Git asli.
- Alur API lokal: profil → kuis/lab → lima badge → penetapan issue → pengajuan PR → revisi → persetujuan → **800 XP** → PDF sertifikat → verifikasi publik.
- Regresi API: preview tanpa penghargaan, misi terkunci, versi lab kedaluwarsa, aksi tidak valid, isolasi siswa, XP hanya sekali, pengajuan idempoten, dan konflik ID pengajuan.
- Regresi reliabilitas: urutan commit terbalik, tujuan login aman, draft rusak/versi salah, pemisahan draft antarsiswa, storage ditolak, dan dua koneksi WebSocket pada dua dev server.
- **Build produksi berhasil** dengan `npm run build`. Ada peringatan bundler tentang direktif `use client` pada lucide-react; build tetap selesai.
- **npm audit: 0 kerentanan yang dilaporkan**, termasuk dependensi pengembangan, saat audit dijalankan.
- Browser: onboarding tiga langkah kembali ke `/lab/M06#praktik`; jawaban kuis bertahan setelah reload; pilihan simulator dan staging README pulih setelah reload; commit dan kuis lulus memberi **25 XP**; tautan materi berikutnya membuka M07; dashboard build produksi tetap menampilkan **25 XP, 1/18 materi, streak 1 hari** setelah reload.
- Pemeriksaan console setelah reload build produksi: **0 error/warning baru**. Preview utama mencatat **`[vite] connected.`** setelah perbaikan.
- Bukti visual: [dashboard data uji](../../work/mvp-audit-dashboard.jpg). Pengujian perjalanan browser memakai penyimpanan QA terpisah dari progres utama. Server dan tab QA sudah ditutup.

## Batas yang masih berlaku

- **Mode Firebase/Cloud Run belum diuji dengan layanan nyata** pada audit ini. Login Google/email, pengiriman email verifikasi/reset, transaksi Firestore, custom claim reviewer, dan domain produksi perlu diuji pada proyek Firebase yang sudah dikonfigurasi sebelum rilis publik. Petunjuk konfigurasi ada di README.
- Guard pergantian akun dan jalur verifikasi email sudah diperbaiki di kode; pengujian akun Firebase nyata tetap diperlukan untuk mengonfirmasi integrasinya.
- Review PR misi akhir dilakukan **manual oleh reviewer**. Alur tes memakai tautan fixture untuk menguji pengajuan/revisi/persetujuan, bukan pemeriksaan PR nyata di GitHub.
- Draft menyimpan jawaban, aksi simulator yang sudah diterapkan, dan mode terminal. Teks editor yang belum disimpan tidak dicadangkan. Repo PowerShell asli tetap sementara di server, bukan salinan dari draft browser.
- URL verifikasi sertifikat pada mode lokal hanya dapat dibuka dari komputer lokal. Sertifikat publik memerlukan `ACADEMY_PUBLIC_ORIGIN` produksi.
- Tidak ada deployment publik atau perubahan konfigurasi akun cloud pada audit ini.

Salinan source sebelum perbaikan tersedia di `../../work/branch-academy-before-mvp-audit/`.
