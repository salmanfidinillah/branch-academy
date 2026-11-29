export const practice = {
  M01: {
    title: 'Bedakan peran Git dan GitHub',
    context:
      'Tim Web Klub ingin mencatat revisi dan membahasnya bersama. Tentukan alat untuk tiap kegiatan.',
    instructions: [
      'Cocokkan kegiatan mencatat riwayat di laptop dengan alat yang tepat.',
      'Cocokkan diskusi usulan perubahan bersama tim dengan alat yang tepat.',
    ],
    takeaway: 'Riwayat Git bisa ada di laptop sebelum perubahan dibagikan ke tim melalui GitHub.',
  },
  M02: {
    title: 'Temukan cara menjalankan proyek',
    context:
      'Kamu baru bergabung dengan Web Klub. Cari perintah yang perlu dijalankan dari petunjuk repo.',
    instructions: [
      'Buka README.md dari tab Code.',
      'Baca bagian menjalankan proyek, lalu pilih perintah yang tertulis di sana.',
    ],
    takeaway:
      'README memberi konteks yang tidak selalu terlihat dari nama file atau daftar branch.',
  },
  M03: {
    title: 'Telusuri perubahan dari file sampai PR',
    context:
      'Instruksi Web Klub perlu diperjelas. Temukan file, permintaan perbaikan, dan usulan yang membahasnya.',
    instructions: [
      'Buka README.md dari tab Code.',
      'Cari issue #3 di tab Issues.',
      'Temukan PR #7 di tab Pull Requests.',
    ],
    takeaway:
      'Code menunjukkan isi branch, Issues menyimpan permintaan, dan Pull Requests memperlihatkan usulan perubahan.',
  },
  M04: {
    title: 'Buat salinan lokal repo Web Klub',
    context: 'Workspace masih kosong. Repo asal dan riwayatnya tersedia di remote latihan.',
    instructions: [
      'Lihat alamat remote yang tercantum pada kartu latihan.',
      'Clone repo tersebut, lalu cek apakah branch main aktif.',
    ],
    takeaway: 'Clone mengambil riwayat dan menyiapkan salinan lokal yang bisa kamu kerjakan.',
  },
  M05: {
    title: 'Temukan baris README yang berubah',
    context:
      'Perintah menjalankan aplikasi sudah diganti. Cari nama file dan isi revisinya dari terminal.',
    instructions: [
      'Gunakan status untuk menemukan file yang berubah.',
      'Tampilkan diff README.md dan bandingkan baris lama dengan baris baru.',
    ],
    takeaway: 'Status merangkum file yang berubah, sementara diff memperlihatkan isi perubahannya.',
  },
  M06: {
    title: 'Commit README tanpa membawa catatan tim',
    context:
      'README sudah siap dibagikan. Catatan rapat di notes.txt masih berupa draf yang perlu tetap di folder kerja.',
    instructions: [
      'Cek status repo dan perhatikan kedua file yang berubah.',
      'Stage README saja. Periksa isi staging sebelum membuat commit.',
      'Buat satu commit, lalu pastikan notes.txt masih berupa perubahan lokal.',
    ],
    takeaway:
      'Staging membuat satu commit bisa berisi perbaikan README tanpa membawa perubahan lain.',
  },
  M07: {
    title: 'Temukan ID commit dari pesannya',
    context:
      'Tim ingin menunjuk perubahan README secara tepat. Cari commit berdasarkan pesan, lalu ambil ID-nya.',
    instructions: [
      'Tampilkan riwayat commit dalam format ringkas.',
      'Pilih ID yang sebaris dengan pesan “Perbaiki instruksi README”.',
    ],
    takeaway:
      'Pesan commit membantu menemukan perubahan, dan ID memungkinkan tim merujuk ke commit yang sama.',
  },
  M08: {
    title: 'Baca posisi dua branch pada grafik',
    context:
      'Branch kerja sudah memiliki satu commit tambahan. Tentukan apa yang ditunjuk setiap label.',
    instructions: [
      'Baca label main pada grafik dan pilih commit yang ditunjuknya.',
      'Lakukan hal yang sama untuk fix/readme.',
    ],
    takeaway:
      'Branch adalah penunjuk ke commit. Commit baru memajukan penunjuk branch tempat kamu bekerja.',
  },
  M09: {
    title: 'Mulai bekerja di branch baru',
    context:
      'Repo dimulai di main. Siapkan branch khusus agar commit perbaikan berikutnya masuk ke tempat yang tepat.',
    instructions: [
      'Buat branch fix/readme dari posisi saat ini dan aktifkan.',
      'Cek status untuk memastikan branch kerja sudah aktif.',
    ],
    takeaway:
      'Membuat branch dari main dan mengaktifkannya memisahkan pekerjaan berikutnya dari main.',
  },
  M10: {
    title: 'Bandingkan posisi lokal dan remote',
    context:
      'Tim belum melihat commit README di GitHub. Bandingkan keadaan repo lokal dengan keadaan server latihan.',
    instructions: [
      'Periksa apakah commit perbaikan tersedia di panel Lokal.',
      'Periksa apakah fix/readme sudah muncul di panel Remote, lalu jawab kedua pilihan.',
    ],
    takeaway: 'Branch lokal bisa maju sebelum server mengenal branch dan commit tersebut.',
  },
  M11: {
    title: 'Kirim branch kerja dan sinkronkan main',
    context: 'Perbaikanmu siap dikirim, dan tim sudah menambah commit di main pada server.',
    instructions: [
      'Terbitkan fix/readme ke origin.',
      'Pindah ke main, lalu ambil pembaruan dengan fast-forward.',
      'Periksa posisi kedua branch pada grafik.',
    ],
    takeaway:
      'Push dan pull menyelesaikan dua pekerjaan berbeda. Selalu cek branch yang menjadi sasaran.',
  },
  M12: {
    title: 'Ubah issue menjadi daftar pekerjaan',
    context:
      'Issue #12 meminta perubahan tertentu. Pilih pekerjaan yang benar-benar perlu dilakukan.',
    instructions: [
      'Buka issue #12 dan baca hasil yang diharapkan.',
      'Tandai hanya perubahan yang diperlukan untuk memenuhi issue tersebut.',
    ],
    takeaway: 'Checklist yang jelas memberi batas tugas dan membantu reviewer memeriksa hasil.',
  },
  M13: {
    title: 'Ajukan perubahan README melalui PR',
    context:
      'Perbaikan sudah tersedia di branch kerja pada remote. Siapkan PR yang bisa dipahami anggota tim.',
    instructions: [
      'Buka formulir PR dan pilih arah perubahan dari fix/readme ke main.',
      'Tulis judul yang menjelaskan perubahan dan cantumkan issue #12 pada deskripsi.',
    ],
    takeaway:
      'Base menentukan tujuan penggabungan, sedangkan head membawa perubahan yang diajukan.',
  },
  M14: {
    title: 'Kirim revisi ke PR yang sudah terbuka',
    context:
      'Reviewer meminta petunjuk instalasi di README. Perbarui branch sumber agar reviewer melihat revisi.',
    instructions: [
      'Baca diff dan komentar reviewer.',
      'Edit README, buat commit, lalu push revisi ke branch PR.',
      'Balas komentar dengan ringkasan perubahan.',
    ],
    takeaway: 'PR mengikuti branch sumber. Push revisi pada branch itu memperbarui PR yang sama.',
  },
  M15: {
    title: 'Buktikan perubahan masuk ke main',
    context:
      'PR #7 siap digabung. Cek hasil pada branch tujuan agar tidak tertukar dengan branch kerja.',
    instructions: [
      'Buka PR #7 dan lakukan merge.',
      'Kembali ke tab Code, pilih main, lalu buka README.md untuk memeriksa hasilnya.',
    ],
    takeaway:
      'Verifikasi setelah merge harus dilakukan pada branch tujuan yang menerima perubahan.',
  },
  M16: {
    title: 'Pulihkan commit yang gagal',
    context: 'README berubah, tetapi Git belum punya perubahan staged untuk dicatat.',
    instructions: [
      'Lihat status untuk memastikan README masih berada di working tree.',
      'Stage perbaikan README dan ulangi commit dengan pesan yang jelas.',
    ],
    takeaway:
      'Menyimpan file di editor membuat perubahan lokal. Staging menentukan apa yang dicatat commit.',
  },
  M17: {
    title: 'Pindahkan pekerjaan sebelum commit',
    context:
      'README diedit di main, tetapi belum ada commit. Simpan perbaikan di branch yang semestinya.',
    instructions: [
      'Buat dan aktifkan fix/readme dari posisi saat ini.',
      'Stage README dan buat commit di branch baru.',
      'Periksa bahwa main tetap menunjuk commit awal.',
    ],
    takeaway:
      'Selama edit belum di-commit, branch baru dari posisi yang sama bisa membawa perubahan working tree.',
  },
  M18: {
    title: 'Selesaikan konflik jadwal',
    context: 'Dua versi README mengubah baris jadwal yang sama. Issue menetapkan jadwal Sabtu.',
    instructions: [
      'Buka editor README dan pertahankan jadwal Sabtu. Hapus semua penanda konflik.',
      'Stage file yang sudah diperbaiki dan selesaikan merge dengan commit.',
    ],
    takeaway:
      'Git perlu isi akhir yang kamu putuskan. Staging menandai bahwa konflik file itu sudah diselesaikan.',
  },
};
