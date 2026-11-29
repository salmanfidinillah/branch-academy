import React from 'react';
import { ArrowLeft } from 'lucide-react';

const documents = {
  '/privasi': {
    title: 'Kebijakan privasi',
    intro:
      'Halaman ini menjelaskan data yang digunakan Branch Academy saat kamu belajar, mengerjakan misi akhir, dan menerbitkan sertifikat.',
    sections: [
      [
        'Akun dan progres',
        'Mode akun memakai Firebase Authentication untuk masuk dengan email atau Google. Branch Academy memakai ID akun dan data profil yang kamu isi untuk menampilkan progres, XP, badge, dan misi. Di mode lokal, cookie sesi menghubungkan browser dengan progres yang disimpan oleh server lokal.',
      ],
      [
        'Review misi akhir',
        'Reviewer dapat melihat nama panggilan, kode siswa, tugas, tautan pull request, dan nama pengguna GitHub yang kamu kirim. Informasi ini dipakai untuk memeriksa kontribusi dan memberi umpan balik.',
      ],
      [
        'Verifikasi sertifikat',
        'Saat kamu memilih untuk menerbitkan sertifikat, nama lengkap, jalur belajar, tanggal lulus, dan kode sertifikat dapat dilihat oleh orang yang membuka tautan verifikasi. Nama yang sama dicetak pada PDF.',
      ],
      [
        'Mengelola data akun',
        'Kamu bisa mengubah nama panggilan dan bio dari halaman Profil. Pilihan pengalaman saat onboarding mengatur petunjuk latihan. Mode lokal menggunakan cookie sesi untuk melanjutkan progres di browser yang sama. Menghapus cookie akan memutus akses browser ke sesi itu.',
      ],
      [
        'Draft latihan di browser',
        'Jawaban kuis, aksi simulator yang sudah diterapkan, dan pilihan mode terminal disimpan di penyimpanan browser agar latihan dapat dilanjutkan setelah halaman dimuat ulang. Draft dipisahkan per siswa dan materi, lalu dihapus setelah latihan lulus. Menghapus data situs pada browser akan menghapus draft, tetapi tidak menghapus progres yang sudah tersimpan di server.',
      ],
    ],
  },
  '/ketentuan': {
    title: 'Ketentuan penggunaan',
    intro:
      'Ketentuan ini berlaku saat kamu membuka materi, menjalankan latihan, atau mengirim bukti misi di Branch Academy.',
    sections: [
      [
        'Ruang latihan',
        'Gunakan repo latihan untuk mencoba perintah Git dan memahami hasilnya. Jaga informasi sensitif milikmu dan timmu saat menulis jawaban, isi file, atau deskripsi pull request.',
      ],
      [
        'Kontribusi di GitHub',
        'Untuk misi akhir, kerjakan issue pada repo yang ditetapkan reviewer. Ikuti aturan kontribusi repo tersebut dan kirim tautan pull request yang kamu kerjakan.',
      ],
      [
        'Sertifikat kelulusan',
        'Sertifikat diterbitkan setelah lima misi kelas lulus dan reviewer menyetujui misi akhir. Cek nama sebelum menerbitkan karena nama itu akan muncul pada PDF dan halaman verifikasi.',
      ],
    ],
  },
  '/tentang': {
    title: 'Tentang Branch Academy',
    intro:
      'Branch Academy adalah platform pembelajaran Git dan GitHub berbahasa Indonesia untuk pemula.',
    sections: [
      [
        'Dari repo pertama ke pull request',
        'Lima kelas dan 18 materi membahas cara membaca repo, menyimpan commit, bekerja dengan branch, mengirim perubahan, dan menyelesaikan konflik.',
      ],
      [
        'Konsep, kuis, dan praktik',
        'Setiap materi memadukan bacaan, dua soal, dan lab yang memeriksa hasil kerja. Misi kelas menggabungkan beberapa keterampilan dalam satu tugas.',
      ],
      [
        'Bukti belajar',
        'Kelima misi kelas menghasilkan badge. Kontribusi yang disetujui reviewer pada misi akhir membuka sertifikat penyelesaian dengan kode verifikasi.',
      ],
    ],
  },
};

export const informationPaths = Object.keys(documents);

export function InformationPage({ path }) {
  const { title, intro, sections } = documents[path];
  return (
    <main id="main" className="legal-page">
      <article className="frame legal-content">
        <a href="/" className="back">
          <ArrowLeft size={16} /> Beranda
        </a>
        <h1>{title}</h1>
        <time className="legal-date" dateTime="2026-11-29">
          Versi 29 November 2026
        </time>
        <p>{intro}</p>
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        {path === '/privasi' && (
          <p>
            <a className="text-link" href="https://firebase.google.com/support/privacy/">
              Privasi dan keamanan Firebase
            </a>
          </p>
        )}
      </article>
    </main>
  );
}
