<div align="center">

# Branch Academy

**Dari repo pertama menuju kontribusi nyata.**

Platform belajar Git dan GitHub berbahasa Indonesia. Baca konsep, uji pemahaman, lalu praktik langsung di peramban.

[Website](https://branchacademy.web.id) · [Wireframe Figma](https://www.figma.com/design/HYOtKl3W7uxPhi0cGBBfnf?node-id=14-2) · [Dokumentasi](docs/README.md) · [Panduan lokal](docs/development.md)

[![Build status](https://github.com/salmanfidinillah/branch-academy/actions/workflows/ci.yml/badge.svg)](https://github.com/salmanfidinillah/branch-academy/actions/workflows/ci.yml)

**18 materi · 5 misi · 800 XP · Sertifikat terverifikasi**

Karya untuk **Crack the Egg · Horizon** · Pembaruan proyek **29 November 2026**

</div>

![Landing desktop Branch Academy dengan kartu registrasi dark glass](docs/screenshots/landing.png)

## Tentang proyek

Branch Academy adalah platform pembelajaran interaktif untuk membantu pemula belajar Git dan GitHub dalam Bahasa Indonesia. Peserta tidak hanya membaca perintah, tetapi juga melihat dampaknya pada file, staging area, branch, dan riwayat commit melalui latihan di browser.

Proyek ini berangkat dari satu tantangan yang sering ditemui saat mulai belajar pengembangan perangkat lunak: Git cepat menjadi kebutuhan ketika bekerja dalam tim, tetapi konsep di balik perintahnya tidak selalu mudah dipahami dari tutorial yang hanya menampilkan daftar perintah. Istilah seperti *working directory*, *staging*, *commit*, *branch*, dan *merge* dapat terasa abstrak jika peserta belum melihat bagaimana perubahan berpindah dari satu tahap ke tahap berikutnya. Akibatnya, pemula bisa menghafal perintah tanpa memahami kondisi repository atau merasa takut membuat kesalahan.

### Mengapa belajar Git dan GitHub itu penting?

Git membantu pengembang mencatat perubahan, membandingkan versi, dan kembali ke riwayat sebelumnya. GitHub menambahkan ruang kolaborasi: tim dapat bekerja pada branch terpisah, membahas perubahan melalui *pull request*, memberi review, dan menggabungkan pekerjaan dengan lebih teratur. Memahami alur ini menjadi bekal penting untuk mengerjakan proyek bersama dan mulai berkontribusi pada repository.

Karena itu, belajar Git bukan hanya soal mengingat sintaks. Peserta perlu memahami mengapa sebuah perubahan belum masuk ke commit, bagaimana branch menjaga pekerjaan tetap terpisah, dan apa yang perlu dilakukan ketika perubahan bertemu konflik. Pengalaman praktik yang aman dapat membantu menjembatani konsep tersebut sebelum peserta bekerja pada repository sungguhan.

### Solusi yang ditawarkan

Branch Academy menyusun proses belajar dari konsep menuju penerapan. Kurikulum berisi **18 materi dalam lima bab** dan **lima misi**. Setiap materi menggabungkan bacaan singkat, kuis dengan pembahasan, dan latihan praktik. Workspace menampilkan terminal latihan, file, staging area, serta grafik commit agar peserta dapat menghubungkan perintah dengan perubahan keadaan repository.

Sesudah membangun dasar, peserta menghadapi skenario yang menyerupai kolaborasi di GitHub: memahami repository dan issue, membuat commit, mengirim branch, membuka pull request, menanggapi review, serta menyelesaikan konflik. Misi akhir memberi jalur untuk mengerjakan kontribusi pada repository yang ditugaskan dan mengirim bukti pull request untuk ditinjau manusia.

### Untuk siapa?

Platform ini ditujukan terutama bagi mahasiswa dan pemula yang baru mengenal Git, GitHub, atau alur kontribusi proyek bersama. Materi disusun bertahap agar peserta dapat memulai dari dasar, berlatih dengan panduan, lalu mencoba alur kerja yang lebih lengkap. Antarmuka responsif memungkinkan materi diakses melalui desktop maupun perangkat mobile.

### Tujuan dan dampak yang diharapkan

Tujuan Branch Academy adalah membuat alur version control lebih mudah dipahami melalui praktik yang terarah, serta membantu peserta membangun kepercayaan diri sebelum berkolaborasi pada proyek nyata. Peserta diharapkan dapat membaca riwayat perubahan, memilih file yang akan di-commit, bekerja pada branch, mengirim pull request, dan memahami langkah dasar saat terjadi konflik.

Dampak tersebut merupakan tujuan desain produk, bukan klaim hasil penelitian atau pengukuran efektivitas belajar. Keberhasilan belajar tetap bergantung pada latihan peserta dan pengalaman mereka di luar platform.

Branch Academy merupakan proyek pembelajaran independen. Sertifikatnya menyatakan penyelesaian program Branch Academy dan bukan sertifikasi resmi GitHub. Review kontribusi pada misi akhir dilakukan oleh reviewer manusia; aplikasi tidak menjamin pull request diterima oleh pemilik repository eksternal.

### Cara belajar di Branch Academy

1. **Pahami konsep** melalui materi singkat dengan contoh kontekstual.
2. **Cek pemahaman** lewat kuis dan pembahasan jawaban.
3. **Praktikkan perintah** di workspace dan amati perubahan pada file serta grafik commit.
4. **Selesaikan misi** untuk mencoba alur repository dan kolaborasi secara bertahap.
5. **Kirim kontribusi akhir** pada repository yang ditugaskan untuk ditinjau reviewer.

Simulator Git dalam browser menggunakan model terbatas untuk keperluan belajar; simulator ini bukan implementasi Git lengkap dan tidak mengakses repository atau akun GitHub peserta. Runner PowerShell opsional menjalankan Git asli hanya pada lingkungan lokal yang dikonfigurasi pengembang. Fitur tersebut tidak tersedia di produksi.

## Fitur utama

| Bagian           | Pengalaman peserta                                                             |
| ---------------- | ------------------------------------------------------------------------------ |
| Akun             | Google atau email, verifikasi email, pemulihan kata sandi                      |
| Orientasi        | Tiga langkah pengenalan, lalu masuk ke dashboard                               |
| Materi           | 18 materi dalam 5 bab; konsep → kuis → praktik                                 |
| Workspace        | Simulator Git, staging area, dan grafik commit                                 |
| Visualisasi Git  | Halaman eksperimen dengan terminal ketik, petunjuk, alur file, dan peta commit |
| PowerShell lokal | Git asli pada workspace sementara; memerlukan PowerShell 7 dan Git             |
| Progres          | XP, streak berbasis WIB, dan 5 badge misi                                      |
| Misi akhir       | Penugasan kontribusi GitHub, pengumpulan PR, dan review manual                 |
| Sertifikat       | PDF dengan kode unik, QR, dan halaman verifikasi publik                        |
| Profil           | Nama tampilan dan bio, tersimpan bersama progres                               |

XP maksimum: **450** dari materi + **250** dari misi + **100** dari misi akhir yang disetujui. Percobaan ulang tidak menggandakan XP.

## Fitur spesial: Visualisasi Git

**Ketik perintah sendiri, lalu lihat apa yang berubah.** [Buka Visualisasi Git](https://branchacademy.web.id/visualisasi-git) melalui menu sidebar setelah masuk.

Halaman eksperimen tersendiri untuk memahami cara kerja Git, terpisah dari materi dan penilaian. Petunjuk diberikan satu langkah setiap kali; peserta mengetik perintah di terminal, bukan menjalankan demo lewat tombol otomatis.

![Visualisasi Git dengan terminal interaktif, petunjuk merge, dan peta commit pada branch main dan fitur](docs/screenshots/visualisasi-git.png)

| Pengalaman      | Yang dipelajari                                                                                |
| --------------- | ---------------------------------------------------------------------------------------------- |
| Commit pertama  | Periksa perubahan dengan `git status`, pilih dengan `git add`, lalu simpan dengan `git commit` |
| Branch & merge  | Buat branch, edit file, simpan perubahan, kembali ke `main`, dan gabungkan dengan fast-forward |
| Kirim ke GitHub | Bandingkan commit lokal dengan remote, lalu coba `git push origin main`                        |

- **Terminal interaktif:** ketik perintah dan tekan Enter; pesan commit boleh disesuaikan. Kesalahan input mendapat penjelasan.
- **Alur file:** bedakan direktori kerja, salinan di staging, dan versi yang sudah tercatat dalam commit.
- **Peta commit:** lihat hubungan commit, posisi branch, dan penanda `HEAD` mengikuti tindakan peserta.
- **Editor file contoh:** ubah `index.html` untuk melihat perbedaan antara menyimpan file, membuat commit, dan mengirim ke remote.
- **Mundur dan ulangi:** bandingkan kondisi sebelum dan sesudah tindakan tanpa memengaruhi progres materi atau XP.

Visualisasi memakai model Git terbatas di browser, bukan terminal sistem atau implementasi Git lengkap. Perintah tidak mengakses repository maupun akun GitHub asli. Screenshot di atas diberikan pengembang dari tampilan aplikasi.

## Pratinjau

### Landing mobile

Registrasi langsung di hero sebagai aksi utama. Pada layar di bawah 768px, tombol Google dan email berada dalam kartu putih yang ringkas; statistik ditampilkan sebelum form.

<p align="center">
  <img src="docs/screenshots/landing-mobile.png" alt="Landing mobile Branch Academy dengan statistik dan form registrasi compact" width="280" />
</p>

### Dashboard

Ringkasan progres, indikator penyelesaian melingkar, XP, streak, badge, dan akses untuk melanjutkan materi.

![Dashboard peserta dengan progres belajar, XP, streak, dan badge](docs/screenshots/dashboard.png)

### Ruang belajar

Daftar bab menandai materi aktif dan selesai. Halaman materi memisahkan bacaan, cek konsep, serta praktik tanpa mengubah alur penilaian.

| Daftar bab dan materi                                                          | Bacaan materi                                                                              |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| ![Halaman Belajar dengan progres dan daftar bab](docs/screenshots/belajar.png) | ![Halaman materi dengan navigasi tiga tahap dan kartu bacaan](docs/screenshots/materi.png) |

<details>
<summary>Lihat tampilan cek konsep</summary>

![Pilihan kuis pada tahap cek konsep](docs/screenshots/kuis.png)

</details>

<details>
<summary>Lihat footer dan identitas kompetisi</summary>

![Footer dengan tautan pengembang dan identitas Horizon](docs/screenshots/footer.png)

</details>

Screenshot landing desktop dan mobile berasal dari versi online yang diberikan pengembang. Screenshot dashboard dan ruang belajar menggunakan data contoh dari pratinjau lokal; progres dan nama peserta dapat berbeda pada akun sebenarnya.

## Alur belajar

![Alur peserta dari halaman utama sampai verifikasi sertifikat](docs/diagrams/user-flow.svg)

Tombol mulai belajar mengantar pengunjung ke login. Akun baru menyelesaikan orientasi sebelum dashboard. Sertifikat diterbitkan setelah seluruh persyaratan belajar dan review misi akhir terpenuhi. [Rincian alur dan peran](docs/user-flow.md).

## Arsitektur

![Arsitektur frontend, autentikasi, API dan penyimpanan](docs/diagrams/architecture.svg)

| Lapisan         | Teknologi                                              |
| --------------- | ------------------------------------------------------ |
| Antarmuka       | React 19, Vite 8, CSS, Lucide, Figtree, JetBrains Mono |
| Produksi        | Cloudflare Workers dan Static Assets                   |
| Identitas       | Firebase Authentication: Google dan email/kata sandi   |
| Data            | Cloud Firestore, region Jakarta                        |
| API lokal       | Express 5, penyimpanan JSON lokal                      |
| Sertifikat      | PDFKit dan QRCode                                      |
| Verifikasi kode | Node Test Runner, Miniflare, Prettier                  |

Browser tidak membaca Firestore secara langsung. Worker memvalidasi token Firebase dan memproses progres di server. Mode lokal terpisah menyediakan sesi latihan tanpa akun cloud. [Arsitektur](docs/architecture.md) · [Keamanan](docs/security.md).

## Jalankan di komputer sendiri

Butuh **Node.js 24+** dan npm.

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://127.0.0.1:3000). Mode lokal tidak memerlukan Firebase; progres tersimpan di `.local/learners.json`. Login produksi Google/email tidak dijalankan oleh mode ini.

Untuk terminal PowerShell asli di Windows:

```powershell
$env:ACADEMY_POWERSHELL = '1'
npm run dev
```

Siapkan PowerShell 7 (`pwsh`) dan Git 2.38+ pada PATH. Fitur ini hanya untuk lingkungan lokal tepercaya. [Konfigurasi lengkap](docs/development.md).

## Pemeriksaan sebelum rilis

```sh
npm run format:check
npm run check:docs
npm test
npm run build:cloudflare
npm run test:worker
```

Untuk menyertakan pengujian integrasi PowerShell:

```powershell
$env:ACADEMY_TEST_POWERSHELL = '1'
npm test
```

[Metode pengujian dan batas cakupan](docs/testing.md). Build dan pengujian tidak memublikasikan perubahan.

## Struktur repositori

```text
branch-academy/
├── docs/                  # Panduan, diagram, dan screenshot
├── public/                # Aset yang disajikan ke browser
├── scripts/               # Build, pemeriksaan, dan administrasi
├── server/                # API lokal, penilaian, PDF, runner Git
├── shared/                # Kontrak dan logika lintas runtime
├── src/
│   ├── components/        # Komponen antarmuka bersama
│   └── lib/               # Klien API
├── test/                  # Pengujian otomatis
├── worker/                # API produksi dan adaptor Cloudflare
├── .env.example           # Contoh konfigurasi, tanpa rahasia
└── cloudflare.config.ts   # Konfigurasi deployment
```

## Dokumentasi

- [Indeks dokumentasi](docs/README.md)
- [Produk, ruang lingkup, dan kompetisi Crack the Egg](docs/competition.md)
- [Alur pengguna dan wireframe](docs/user-flow.md)
- [Arsitektur dan model data](docs/architecture.md)
- [Referensi API](docs/api.md)
- [Pengembangan lokal](docs/development.md)
- [Deployment Cloudflare dan Firebase](docs/deployment.md)
- [Keamanan dan privasi](docs/security.md)
- [Pengujian dan pemeriksaan rilis](docs/testing.md)
- [Panduan desain dan aset](docs/design.md)

## Batasan yang perlu diketahui

- Review kontribusi GitHub dilakukan manusia; aplikasi tidak otomatis menyetujui kualitas PR.
- Rate limiting khusus per pengguna belum diterapkan. Lihat [catatan keamanan](docs/security.md).

## Pengembang

**Salman Fidinillah** · [GitHub](https://github.com/salmanfidinillah) · [LinkedIn](https://www.linkedin.com/in/salman-fidinillah/)

Disiapkan sebagai karya **Crack the Egg**, kompetisi pembuatan website responsif dalam konteks **Horizon**, dengan tema **“Case of the Unseen”**. [Poster dan konteks kompetisi](docs/competition.md). Identitas visual kompetisi ditampilkan sebagai konteks karya, bukan klaim kerja sama dengan penyedia teknologi. Kredit aset pihak ketiga tersedia di [panduan aset](docs/design.md).

