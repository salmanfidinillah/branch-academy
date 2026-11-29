export const courses = [
  {
    id: 'C01',
    title: 'Kenalan dengan Git & GitHub',
    badge: 'Repo Explorer',
    icon: 'folder',
    color: 'mint',
    summary: 'Baca README dan temukan tempat tim membahas perubahan.',
    count: 3,
  },
  {
    id: 'C02',
    title: 'Commit Pertamamu',
    badge: 'First Commit',
    icon: 'commit',
    color: 'blue',
    summary: 'Kenali perubahan, pilih file, dan simpan commit pertamamu.',
    count: 4,
  },
  {
    id: 'C03',
    title: 'Branch dan Remote',
    badge: 'Branch Builder',
    icon: 'branch',
    color: 'purple',
    summary: 'Kerjakan perubahan di branch sendiri dan kirim ke remote.',
    count: 4,
  },
  {
    id: 'C04',
    title: 'Kolaborasi di GitHub',
    badge: 'PR Contributor',
    icon: 'pr',
    color: 'orange',
    summary: 'Kerjakan issue, tanggapi review, dan gabungkan pull request.',
    count: 4,
  },
  {
    id: 'C05',
    title: 'Memperbaiki Kesalahan Git',
    badge: 'Conflict Resolver',
    icon: 'shield',
    color: 'pink',
    summary: 'Atasi staging kosong, salah branch, dan merge conflict.',
    count: 3,
  },
];

export const missions = [
  {
    id: 'MC01',
    course: 'C01',
    title: 'Peta Repo Web Klub',
    goal: 'Buka README, pilih perintah menjalankan proyek, baca issue #3, lalu temukan PR #7.',
    hint: 'Gunakan tab Code, Issues, dan Pull Requests.',
  },
  {
    id: 'MC02',
    course: 'C02',
    title: 'Satu Perbaikan, Satu Commit',
    goal: 'Perbaiki “Intruksi” menjadi “Instruksi” di README, commit hanya README, lalu pilih commit itu dari riwayat.',
    hint: 'Simpan edit di editor, stage README, lalu jalankan git log --oneline.',
  },
  {
    id: 'MC03',
    course: 'C03',
    title: 'Kirim Branch Kerjamu',
    goal: 'Buat branch fix/readme, tambahkan npm install di README, commit, lalu push branch tersebut.',
    hint: 'Gunakan git switch -c sebelum mengedit dan git push -u untuk push pertama.',
  },
  {
    id: 'MC04',
    course: 'C04',
    title: 'Dari Issue ke Merge',
    goal: 'Baca issue #21. Di branch fix/issue-template, tambahkan bagian “## Langkah reproduksi” ke template bug, commit, push, dan buka PR yang merujuk #21. Tanggapi review, kirim revisi, lalu merge.',
    hint: 'Buka tab Pull Requests setelah push. Setelah mendapat review, commit contoh langkah dan push ke branch yang sama.',
  },
  {
    id: 'MC05',
    course: 'C05',
    title: 'Satukan Jadwal dan Lokasi',
    goal: 'Selesaikan konflik di docs/acara.md. Simpan “Jadwal: Sabtu” dan “Lokasi: Lab A”, stage file, lalu buat merge commit.',
    hint: 'Hapus semua penanda konflik. Gunakan git add dengan nama file lalu git commit.',
  },
];

export const labVersion = 1;

export function chapterActivities(catalog, courseId) {
  return [
    ...catalog.lessons.filter((item) => item.course === courseId),
    ...catalog.missions.filter((item) => item.course === courseId),
  ];
}

export function learningSequence(catalog) {
  return catalog.courses.flatMap((course) => chapterActivities(catalog, course.id));
}
