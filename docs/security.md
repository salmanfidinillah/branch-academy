# Keamanan dan privasi

## Perlindungan yang diterapkan

- ID token Firebase diverifikasi server, termasuk penerbit, audience, dan tanda tangan.
- Email terverifikasi diperlukan untuk akses belajar produksi.
- Hak reviewer berasal dari klaim server, terpisah dari profil pengguna.
- Firestore menolak akses klien langsung; service account disimpan sebagai secret.
- XP dan status kelulusan dihitung server; pembaruan progres melindungi dari penghargaan ganda.
- Payload dibatasi dan input profil, URL bukti, serta transisi misi akhir divalidasi.
- Respons API tidak di-cache; header keamanan melindungi tipe konten dan penyematan halaman.
- Sertifikat menggunakan kode acak dan menyediakan verifikasi publik terbatas.

## Batasan

Rate limiting khusus pengguna belum diterapkan. Kebijakan IAM, keamanan akun administrator, retensi data, dan pemantauan layanan tetap perlu dikelola operator. Pemeriksaan otomatis tidak membuktikan ketiadaan seluruh kerentanan.

Runner PowerShell hanya untuk mesin lokal tepercaya. Jangan menyalakannya sebagai eksekutor perintah umum yang dapat diakses internet. Sesi lokal tanpa password bukan autentikasi produksi.

## Rahasia dan data

Jangan commit `.env`, `.local`, `.cloudflare-secrets`, token, service account, atau data akun. Gunakan data sintetis untuk pengujian. Nama dan data sertifikat yang memang ditampilkan publik harus dipahami peserta sebelum penerbitan.

Laporkan temuan secara privat kepada pengelola sebelum memublikasikan detail eksploitasi. Jangan menyertakan token atau informasi peserta dalam laporan.

## Tanggal dan provenance

Tanggal lulus dan terbit pada sertifikat, log server, kompatibilitas runtime, serta audit historis harus sesuai kejadian. Fixture dan pratinjau perlu ditandai jelas sebagai contoh dan tidak boleh mengubah bukti nyata.
