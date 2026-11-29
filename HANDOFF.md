# Serah terima Branch Academy

Dokumen ini menjelaskan snapshot proyek yang dikemas pada 15 November 2026. Baca bersama README.md dan docs/README.md sebelum melanjutkan pekerjaan.

## Mulai dari sini

1. Ekstrak seluruh folder `branch-academy` dari ZIP.
2. Buka folder itu sebagai workspace di editor atau agen coding.
3. Pasang Node.js 24+ dan npm, lalu jalankan `npm ci`.
4. Jalankan `npm run dev`, lalu buka http://127.0.0.1:3000.
5. Mode lokal tidak membutuhkan akun Firebase. Akun lokal baru menyelesaikan orientasi sebelum dashboard.
6. Gunakan isi PROMPT-LANJUTKAN.md sebagai pesan awal di chat/akun baru. Prompt bukan pengganti kode; agen baru harus bisa membaca folder proyek.

`.env.example` hanya referensi. `npm run dev` tidak membaca `.env` otomatis; lihat docs/development.md untuk pemuatan eksplisit.

## Produk dan identitas

- Branch Academy: pembelajaran Git dan GitHub berbahasa Indonesia untuk pemula.
- 18 materi, 5 bab/misi, 5 badge, maksimum 800 XP, misi akhir yang ditinjau reviewer, dan sertifikat PDF dengan QR/verifikasi publik.
- Konteks kompetisi: Crack the Egg / Horizon, tema Case of the Unseen; lihat docs/competition.md. Logo tidak berarti kerja sama dengan penyedia teknologi.
- Produksi: https://branchacademy.web.id.
- GitHub pengembang: https://github.com/salmanfidinillah/ (tanpa `/cyber`). LinkedIn: https://www.linkedin.com/in/salman-fidinillah/.
- Wireframe: https://www.figma.com/design/HYOtKl3W7uxPhi0cGBBfnf?node-id=14-2.
- Tampilan: navy, aksen hijau, Figtree dan JetBrains Mono; pertahankan komponen serta pola antarmuka yang sudah ada.

## Status terakhir

Versi aplikasi terakhir berhasil dipublikasikan melalui koneksi Cloudflare milik pemilik: `98cdeb2db9f243859513c3e3809ec490`. Aset live dicocokkan dengan build lokal dan endpoint publik diperiksa. README terbaru sudah memuat screenshot Visualisasi Git yang diberikan pemilik. Dokumentasi serah-terima dan ZIP ini tidak dipublikasikan.

Fitur khusus `/visualisasi-git` sudah live: terminal yang diketik sendiri, petunjuk bertahap, alur file tiga tahap, editor index.html, peta commit/branch/HEAD, remote simulasi, undo/reset. Tiga latihan: commit pertama, branch & fast-forward merge, dan push. Parser hanya subset Git di browser; tidak menjalankan shell, tidak mengakses GitHub asli, tidak memberi XP dan tidak mengubah progres materi. Jangan menggantinya kembali menjadi tombol otomatis untuk menjalankan perintah. Pemilik menyukai terminal saat ini; revisi tampilan terakhir berfokus pada panel visual file/staging/commit.

Perubahan terakhir pada aplikasi hanya fitur visualisasi; autentikasi dan penilaian materi tetap dipertahankan. Penambahan README terakhir bersifat dokumentasi. Belum ada commit atau push GitHub yang dilakukan dalam rangkaian pekerjaan ini; jangan menganggap ZIP memuat riwayat Git.

## Peta kode

| Lokasi                                         | Tanggung jawab                                                  |
| ---------------------------------------------- | --------------------------------------------------------------- |
| src/app.jsx                                    | Routing pathname, bootstrap sesi, akses halaman, lazy loading   |
| src/landing.jsx, src/site.css                  | Landing, footer, pengenalan fitur, tautan sosial                |
| src/shell.jsx, src/app.css, src/base.css       | Sidebar, shell, UI aplikasi dan token desain                    |
| src/auth.jsx, src/onboarding.jsx               | Google/email dan orientasi pengguna                             |
| src/learning.jsx                               | Dashboard, katalog bab, progres dan badge                       |
| src/workspace.jsx                              | Materi, kuis, praktik dan workspace                             |
| src/account.jsx                                | Profil/bio, misi akhir, reviewer, sertifikat/verifikasi         |
| src/git-visualizer.jsx, src/git-visualizer.css | UI terminal ketik dan panel visual Git                          |
| shared/git-visualizer.js                       | Model simulasi dasar dan petunjuk Visualisasi Git               |
| shared/catalog.js, shared/simulator.js         | Konten/kontrak materi dan simulasi latihan                      |
| shared/navigation.js                           | Tujuan login, orientasi, guard dan return path                  |
| src/lib/api.js                                 | Permintaan API dan penanganan respons                           |
| server/                                        | Express lokal, penyimpanan, penilaian, PDF, PowerShell opsional |
| worker/index.js, worker/firebase.js            | API produksi Cloudflare dan validasi token/Firestore            |
| firestore.rules                                | Penolakan akses klien langsung; IAM server terpisah             |
| test/, scripts/                                | Tes, build, administrasi dan alat operasional                   |
| docs/                                          | Panduan, diagram, screenshot, dokumentasi API dan kompetisi     |

## Arsitektur dan alur yang harus dijaga

React 19 + Vite 8 + CSS; Express 5 untuk lokal. Produksi menggunakan Cloudflare Workers/Static Assets, Firebase Authentication, dan Firestore Jakarta (`asia-southeast2`). Project Firebase saat ini `branch-academy-avilab`. Browser memakai token Firebase ke API server; jangan membuka akses langsung Firestore atau mengirim service account ke frontend.

- CTA belajar bagi tamu menuju login. Akun baru menyelesaikan orientasi sebelum dashboard.
- Setelah orientasi, tombol mulai belajar menuju dashboard, bukan langsung materi pertama.
- Simpan bio profil; jangan kembalikan label menjadi pengalaman Git.
- Materi mengikuti konsep → cek pemahaman → praktik. Penghargaan dihitung server dan tidak berulang untuk pengiriman ulang.
- Sertifikat memerlukan persyaratan belajar dan keputusan reviewer, bukan sekadar nama yang diketik.
- Domain utama dan Firebase authDomain produksi memakai branchacademy.web.id; `/__/auth/` diproksi ke Firebase. Jangan merusak route ini.
- PowerShell asli hanya opsional di lokal dan memerlukan pwsh 7 serta Git. Jangan membuka runner lokal sebagai shell publik.

## Validasi snapshot

Pemeriksaan terbaru: 48 tes lulus, 2 tes PowerShell dilewati tanpa mode integrasi khusus. Build produksi dan runtime Worker/Miniflare berhasil. Ada peringatan build `use client` dari dependency Lucide yang tidak menggagalkan build. Periksa hasil di lingkungan baru; angka ini bukan jaminan setiap mesin identik.

Perintah yang tersedia:

```sh
npm run format:check
npm run check:docs
npm test
npm run build:cloudflare
npm run test:worker
```

Untuk integrasi PowerShell di Windows, pasang pwsh/Git, lalu atur ACADEMY_TEST_POWERSHELL=1 sebelum npm test. Jangan menyatakan pengujian ini lulus jika dilewati.

## Hal yang belum tuntas

- Audit otomatis tidak membuktikan aplikasi bebas bug/celah. Audit keamanan penuh sebelumnya belum selesai.
- Peringatan React heuristik seperti dependency effect dan komponen besar perlu verifikasi sebelum refactor.
- Potensi token reviewer lama setelah role dicabut belum dibuktikan sebagai kerentanan; perlu pemeriksaan kebijakan dan tes terisolasi.
- Performa mobile masih perlu pengukuran ulang yang terkontrol. Pengukuran terakhir sebelumnya 60–62 dengan peringatan CPU; jangan mengklaim peningkatan tanpa data baru.
- Google/email/OAuth, email nyata, IAM, billing, DNS dan Firestore produksi memerlukan akses pemilik dan pengujian terpisah. Build lokal bukan bukti alur cloud berhasil.
- Template email kustom pernah ditolak layanan (`EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED`); jangan menyatakan template HTML sudah aktif hanya karena file persiapannya ada.
- `docs/archive/` berisi catatan historis; jangan jadikan semua klaim/angka di sana sebagai status saat ini.

## Isi ZIP dan yang sengaja tidak disertakan

ZIP mencakup kode sumber, aset publik, screenshot, diagram, seluruh dokumentasi, skrip, tes, package.json/lockfile, konfigurasi publik Firebase/Cloudflare, serta prompt serah-terima. Tidak termasuk node_modules, dist, cache/build Cloudflare, output preview, data `.local`, `.git`, log, file `.env` nyata, kredensial service account, token, dan folder `.cloudflare-secrets`. Dependency dipulihkan lewat npm ci; build lewat npm run build:cloudflare. ZIP bukan backup database Firestore dan tidak berisi data peserta.

## Menggunakan akun lain

Mengganti akun chat/agen cukup dengan membuka source ZIP dan memberikan prompt serah-terima. Akses Cloudflare/Firebase/GitHub/Figma tidak ikut berpindah melalui ZIP atau prompt. Untuk deployment dari akun/komputer lain, pemilik harus menghubungkan layanan atau memberi akses yang sesuai, atau membuat resource baru dan memperbarui konfigurasi publik dengan izin pemilik. Jangan meminta kunci privat ditempelkan di chat; gunakan penyimpanan secret layanan. Cloudflare CLI lokal sebelumnya belum login; deployment dilakukan lewat koneksi plugin Cloudflare.

Kelengkapan kode tidak menjamin koneksi layanan aktif di akun baru. Baca docs/deployment.md sebelum publikasi. Perintah `npm run deploy:cloudflare` mengharapkan secret lokal yang memang tidak ada dalam ZIP; jangan jalankan tanpa konfigurasi dan otorisasi.

## Preferensi kerja pemilik

Gunakan bahasa Indonesia yang jelas dan santai. Kerjakan scope yang diminta saja. Pertahankan UI navy/hijau dan kenyamanan HP/tablet. Jangan commit, push, atau deploy kecuali diminta pada tugas aktif. Jangan membuat commit palsu, tanggal pengerjaan palsu, atau mengganti compatibility date agar terlihat lebih baru. Runtime compatibility date yang ada merupakan kontrak teknis, bukan tanggal karya; tanggal audit harus nyata. Jangan menambahkan klaim sponsor atau kelulusan tes yang belum diverifikasi.
