# Alur pengguna dan wireframe

[Wireframe Branch Academy di Figma](https://www.figma.com/design/HYOtKl3W7uxPhi0cGBBfnf?node-id=14-2).

Wireframe mencakup halaman desktop, mobile, keadaan validasi, dan komponen. Implementasi dapat berkembang setelah wireframe dibuat; kode aplikasi menjadi acuan perilaku yang berjalan.

![Alur peserta](diagrams/user-flow.svg)

## Peserta

1. Buka landing dan pilih mulai belajar atau materi pertama.
2. Masuk dengan Google atau email; akun email harus diverifikasi.
3. Akun baru menyelesaikan orientasi. Tombol akhir menuju dashboard.
4. Pilih materi: baca konsep, jawab kuis, praktik, lalu kirim penilaian.
5. Selesaikan materi bab untuk membuka misi dan memperoleh badge.
6. Kerjakan penugasan kontribusi GitHub, lalu kumpulkan URL PR dan identitas GitHub.
7. Jika reviewer meminta revisi, perbaiki dan kumpulkan ulang.
8. Setelah seluruh syarat terpenuhi, terbitkan sertifikat dan unduh PDF.

Tautan materi pertama menyimpan tujuan login. Pengunjung tidak memperoleh akses belajar produksi dengan melewati login.

## Reviewer

Reviewer merupakan akun dengan hak khusus dari server. Reviewer menetapkan repository, issue, branch dasar, dan kriteria; memeriksa bukti kontribusi; lalu menyetujui atau meminta revisi. Hak reviewer tidak dapat diaktifkan lewat pengeditan profil peserta.

## Pengunjung publik

Dapat melihat informasi produk, kurikulum, ketentuan, privasi, serta memeriksa sertifikat melalui kode. Endpoint verifikasi tidak memberikan akses ke profil akun lengkap.
