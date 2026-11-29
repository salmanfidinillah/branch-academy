# Pengujian dan kesiapan rilis

## Pemeriksaan otomatis

| Perintah                   | Cakupan                                                                   |
| -------------------------- | ------------------------------------------------------------------------- |
| `npm run format:check`     | Konsistensi format source dan dokumen aktif                               |
| `npm run check:docs`       | Referensi berkas dan gambar Markdown lokal                                |
| `npm test`                 | Penilaian, progres, misi akhir, otorisasi, sertifikat, dan kontrak server |
| `npm run build:cloudflare` | Kompilasi frontend dan bundle produksi                                    |
| `npm run test:worker`      | Runtime Worker lokal, API, header, dan keluaran PDF                       |
| `npm audit`                | Kerentanan dependency yang tercatat di registry                           |

PowerShell opsional: atur `ACADEMY_TEST_POWERSHELL=1` sebelum `npm test`. Pengujian runner memerlukan `pwsh` dan Git pada PATH; tanpa keduanya, pengujian terkait dapat dilewati.

## Hasil pemeriksaan snapshot serah-terima

- `npm test`: **48 lulus, 2 dilewati**, tanpa gagal. Dua pengujian integrasi PowerShell memerlukan mode dan perangkat pendukung tersendiri.
- Build frontend/Worker dan pemeriksaan runtime Worker berhasil pada revisi Visualisasi Git terakhir.
- Terminal ketik, pesan commit bebas, edit file, staging, switch, fast-forward merge, dan undo diperiksa lewat browser lokal. Dokumen tidak meluber pada lebar 320 dan 768 px.
- Aset produksi terakhir dicocokkan dengan build lokal; API health/catalog merespons 200 dan endpoint progres tanpa token merespons 401.

Angka ini merupakan hasil terakhir yang dicatat sebelum pengemasan. Jalankan ulang di lingkungan baru. Pengujian lokal tidak menggantikan pengujian login, email, reviewer, dan sertifikat end-to-end pada akun produksi.

## Audit responsif 29 November 2026

Landing, dashboard lokal dengan akun sintetis, katalog belajar, Visualisasi Git, kebijakan privasi, dan profil diperiksa pada viewport 320, 390, 768, dan 1440 piksel menggunakan Microsoft Edge headless. Tidak ditemukan overflow horizontal atau error JavaScript. Audit visual menemukan logo GitHub dekoratif menutupi judul landing pada layar kecil; posisinya digeser ke atas dan judul diperiksa ulang pada 390 piksel. Ini emulasi viewport desktop, bukan pengujian perangkat fisik atau Safari/iOS.

## Catatan pemeriksaan sebelumnya

- Pada pemeriksaan sebelumnya dengan integrasi PowerShell aktif, **69 pengujian lulus**, termasuk 18 materi dan 5 misi melalui Git/PowerShell asli. Ini bukan hasil default snapshot sekarang.
- Build frontend dan Worker berhasil; pemeriksaan runtime Worker, penolakan akses tamu, dan PDF berhasil.
- Pemeriksaan format dan tautan dokumentasi berhasil.
- `npm audit` melaporkan 0 kerentanan pada dependency yang terpasang.

Vite masih menampilkan peringatan direktif `use client` dari dependency Lucide; build tetap selesai. Pemeriksaan ini dilakukan lokal, tanpa commit, push, atau deploy. Jalankan ulang pemeriksaan setelah perubahan berikutnya.

## Pemeriksaan manual sebelum publikasi

1. Pengunjung menekan mulai belajar dan diarahkan ke login.
2. Akun baru menyelesaikan orientasi, lalu masuk dashboard.
3. Materi melewati konsep, kuis, praktik, dan penilaian; kirim ulang tidak menggandakan XP.
4. Reviewer dapat memberi tugas dan memutuskan pengumpulan; peserta tidak dapat mengakses fungsi reviewer.
5. PDF dapat dibuka, QR mengarah ke domain benar, kode valid dapat diverifikasi, kode salah ditolak.
6. Navigasi, form, tab materi, terminal, dan footer tetap terbaca pada ponsel dan tablet; periksa keyboard dan reduced motion.
7. Uji login Google dan email, verifikasi email, reset kata sandi, dan penerimaan pesan nyata pada akun uji sendiri.

Build dan Miniflare tidak menguji pengiriman email atau persetujuan OAuth nyata. Screenshot bukan bukti seluruh interaksi bebas bug. Catatan audit lama di `archive/` merupakan rekaman historis, bukan hasil pengujian setiap perubahan berikutnya.
