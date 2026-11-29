Aku melanjutkan Branch Academy melalui akun/chat lain. File ZIP sudah diekstrak dan folder `branch-academy` adalah workspace proyek. Tolong pahami proyek dari file yang benar-benar ada; jangan mengandalkan riwayat percakapan sebelumnya.

Baca berurutan: HANDOFF.md, README.md, docs/README.md, docs/development.md, docs/architecture.md, docs/deployment.md, dan docs/testing.md. Periksa package.json serta konfigurasi sebelum menjalankan perintah. Catatan docs/archive adalah historis.

Branch Academy adalah platform belajar Git/GitHub berbahasa Indonesia: 18 materi, 5 misi/badge, dashboard, terminal latihan, misi akhir dengan review manusia, sertifikat PDF/QR, serta halaman khusus `/visualisasi-git`. Stack React/Vite/CSS, Express lokal, Cloudflare Workers produksi, Firebase Auth dan Firestore Jakarta. Produksi: https://branchacademy.web.id. Wireframe dan tautan pengembang ada di README.

Fitur Visualisasi Git terbaru menggunakan terminal yang diketik sendiri, bukan tombol yang otomatis menjalankan perintah. Ada petunjuk satu langkah, pesan commit bebas, editor index.html, alur direktori kerja → staging → commit, peta branch/HEAD, push simulasi, undo/reset. Ini subset Git di browser; jangan menjalankan input pengguna sebagai shell atau menghubungkan ke repo asli. Pertahankan terminal dan identitas navy/hijau. Sumber utama: src/git-visualizer.jsx, src/git-visualizer.css, shared/git-visualizer.js.

Tolong mulai dengan:

1. Ringkas pemahaman arsitektur, alur pengguna, status implementasi, dan bagian kode yang relevan.
2. Periksa apakah dependency sudah terpasang. Jika perlu, gunakan Node.js 24+ dan npm ci. Jalankan npm run dev untuk preview lokal. Mode lokal tidak memerlukan Firebase.
3. Jalankan pemeriksaan yang sesuai pekerjaan; gunakan hasil nyata, sebutkan tes yang dilewati. Baseline terakhir 48 tes lulus dan 2 tes PowerShell dilewati, build serta runtime Worker berhasil.
4. Jelaskan singkat rencana perubahan yang sesuai tugas di bawah, lalu kerjakan sampai terverifikasi. Jangan mengubah bagian lain atau melakukan refactor besar tanpa kebutuhan.

Hal yang wajib dijaga: tamu diarahkan ke login untuk belajar; akun baru onboarding lalu dashboard; profil memakai bio; XP/sertifikat divalidasi server; akses Firestore klien tetap ditolak; handler auth domain kustom tetap berjalan. Tidak ada token, service account, data peserta, atau backup database dalam ZIP. Koneksi akun layanan harus disambungkan secara sah; jangan meminta rahasia ditempelkan ke chat dan jangan menganggap kamu sudah punya akses produksi.

Jangan commit, push GitHub, deploy, mengubah DNS/database/rules produksi, atau menerbitkan sertifikat kecuali aku secara eksplisit meminta tindakan tersebut dalam tugas ini. Jangan mengarang tanggal/riwayat commit atau klaim bebas bug. Sebutkan keterbatasan verifikasi dan hasil pengukuran apa adanya. Berkomunikasilah dalam bahasa Indonesia.

TUGAS YANG INGIN KULANJUTKAN:
[Tulis permintaan berikutnya di sini. Jika masih kosong, pahami source dan berikan ringkasan serta pilihan langkah berikutnya tanpa mengubah kode atau layanan.]
