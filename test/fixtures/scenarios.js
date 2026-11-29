import { initialState } from '../../shared/simulator.js';

const term = (...commands) => commands.map((command) => ({ kind: 'terminal', command }));
const pick = (key, value) => ({ kind: 'select', key, value });
const open = (target, branch = 'main') => ({ kind: 'open', target, branch });
const edit = (path, value) => ({ kind: 'edit', path, value });
const pr = (head, number) => ({
  kind: 'openPr',
  head,
  base: 'main',
  title: 'Perbaiki dokumen',
  description: 'Menjawab #' + number,
});
const merge = { kind: 'merge' };
const reply = { kind: 'reply', value: 'Revisi sudah dikirim.' };
const template = '.github/ISSUE_TEMPLATE/bug_report.md';
const stageReadme = term('git add README.md', 'git commit -m "Perbaiki README"');
export { term, edit, open, merge };
export const scenarios = {
  M01: [pick('version', 'Git'), pick('discussion', 'GitHub')],
  M02: [open('README.md'), pick('run', 'npm run dev')],
  M03: [open('README.md'), open('#3'), open('#7')],
  M04: term('git clone ' + initialState('M04').cloneUrl),
  M05: term('git status', 'git diff -- README.md'),
  M06: stageReadme,
  M07: [...term('git log --oneline'), pick('commit', 'b18a2d4')],
  M08: [pick('main', 'c04a001'), pick('work', 'b18a2d4')],
  M09: term('git switch -c fix/readme', 'git status'),
  M10: [pick('local', 'Ya'), pick('remote', 'Tidak')],
  M11: term('git push -u origin fix/readme', 'git switch main', 'git pull --ff-only'),
  M12: [open('#12'), pick('install', 'Ya'), pick('start', 'Ya')],
  M13: [pr('fix/readme', 12)],
  M14: [
    open('diff'),
    open('review'),
    edit('README.md', '# Web Klub\nnpm install\nnpm run dev'),
    ...stageReadme,
    ...term('git push'),
    reply,
  ],
  M15: [merge, open('README.md')],
  M16: stageReadme,
  M17: [...term('git switch -c fix/readme'), ...stageReadme],
  M18: [
    edit('README.md', '# Acara Klub\nJadwal: Sabtu'),
    ...term('git add README.md', 'git commit'),
  ],
  MC01: [open('README.md'), pick('run', 'npm run dev'), open('#3'), open('#7')],
  MC02: [
    edit('README.md', '# Web Klub\n## Instruksi\nnpm run start'),
    ...stageReadme,
    ...term('git log --oneline'),
    pick('commit', 'ba00001'),
  ],
  MC03: [
    ...term('git switch -c fix/readme'),
    edit('README.md', '# Web Klub\nnpm install'),
    ...stageReadme,
    ...term('git push -u origin fix/readme'),
  ],
  MC04: [
    open('#21'),
    ...term('git switch -c fix/issue-template'),
    edit(template, '# Laporan bug\n\n## Langkah reproduksi'),
    ...term(
      'git add ' + template,
      'git commit -m "Tambah langkah"',
      'git push -u origin fix/issue-template',
    ),
    pr('fix/issue-template', 21),
    open('review'),
    edit(template, '# Laporan bug\n\n## Langkah reproduksi\n1. Klik tombol Daftar.'),
    ...term('git add ' + template, 'git commit -m "Tambah contoh"', 'git push'),
    reply,
    merge,
  ],
  MC05: [
    edit('docs/acara.md', '# Acara Klub\nJadwal: Sabtu\nLokasi: Lab A'),
    ...term('git add docs/acara.md', 'git commit'),
  ],
};
