# Persiapan template email

Template berikut disimpan sebagai sumber yang dapat ditinjau, bukan bukti bahwa template kustom sudah aktif di Firebase.

- [Verifikasi email](verifyEmailTemplate.html)
- [Reset kata sandi](resetPasswordTemplate.html)
- [Pemulihan perubahan alamat email](changeEmailTemplate.html)
- [Pemulihan perubahan autentikasi dua langkah](revertSecondFactorAdditionTemplate.html)

Placeholder Firebase harus tetap utuh. Tinjau URL tindakan, identitas pengirim, dan dukungan fitur pada project sebelum menerapkan template. Aplikasi tidak menyediakan pengaturan autentikasi dua langkah hanya karena template pemulihannya tersedia.

Bahasa default autentikasi adalah Indonesia. Saat penyiapan sebelumnya, layanan menolak penggantian template dengan `EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED`. Pengiriman tetap menggunakan template bawaan; perubahan nama pengirim, HTML, subjek, dan action URL belum berhasil diterapkan. Panduan bantuan: [Firebase email troubleshooting](https://firebase.google.com/support/troubleshooter/auth/email/help).

`scripts/email-templates.mjs` merupakan skrip administrasi yang dapat mengubah project cloud. Jangan menjalankannya sebagai bagian build atau pemeriksaan dokumentasi. File hasil generasinya berada di `output/email/`; salinan di folder ini menjadi bahan peninjauan.

[Konfigurasi deployment](../deployment.md).
