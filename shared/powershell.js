export const localCloneName = 'web-klub.git';

// These lessons combine a real terminal observation with actions in the GitHub-style panel.
export const powerChecks = {
  M01: {
    evidence: 'history',
    command: 'git log --oneline',
    detail: 'Lihat riwayat commit lokal, lalu cocokkan kedua kartu di panel repo.',
  },
  M02: {
    evidence: 'readme',
    command: 'Get-Content README.md',
    detail: 'Baca README di PowerShell, lalu pilih perintah menjalankan proyek.',
  },
  M03: {
    evidence: 'readme',
    command: 'Get-Content README.md',
    detail: 'Baca README di PowerShell, lalu telusuri issue dan PR di panel repo.',
  },
  M08: {
    evidence: 'branches',
    command: 'git branch --list',
    detail: 'Lihat nama branch di PowerShell, lalu cocokkan posisi branch pada grafik.',
  },
  M10: {
    evidence: 'branches',
    command: 'git branch -a',
    detail: 'Tampilkan branch lokal dan pelacak remote, lalu bandingkan keduanya di panel repo.',
  },
  M12: {
    evidence: 'readme',
    command: 'Get-Content README.md',
    detail: 'Periksa instruksi yang sudah ada di README, lalu susun checklist dari issue #12.',
  },
  M13: {
    evidence: 'branches',
    command: 'git branch -r',
    detail: 'Periksa branch remote yang tersedia sebelum membuka pull request di panel repo.',
  },
  M15: {
    evidence: 'merged-main',
    command: 'git pull --ff-only',
    detail:
      'Setelah merge di panel PR, sinkronkan main di PowerShell dan buka README pada branch tujuan.',
  },
  MC01: {
    evidence: 'readme',
    command: 'Get-Content README.md',
    detail: 'Baca README di PowerShell, lalu telusuri repo, issue, dan PR.',
  },
};
