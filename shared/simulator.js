import { labVersion } from './catalog.js';

const cloneUrl = 'https://git.branch-academy.example/web-klub.git';
const readme =
  '# Web Klub\n\nProyek latihan kolaborasi Git.\n\n## Menjalankan proyek\nnpm run start';
const revised = readme.replace('npm run start', 'npm run dev');
const template = '.github/ISSUE_TEMPLATE/bug_report.md';
const readmeLabIds = ['M05', 'M06', 'M16', 'M17'];
const existingBranchLabIds = ['M08', 'M10', 'M11', 'M13', 'M14', 'M15'];
const repoOnly = ['M01', 'M02', 'M03', 'M08', 'M10', 'M12', 'M13', 'M15', 'MC01'];
const branches = ['main', 'fix/readme', 'fix/issue-template'];
export const labMode = (id) =>
  repoOnly.includes(id)
    ? 'repo'
    : ['M14', 'M18', 'MC04', 'MC05'].includes(id)
      ? 'hybrid'
      : 'terminal';

function makeCommit(id, message, tree, parents = []) {
  return { id, message, tree: { ...tree }, parents };
}

export function initialState(id) {
  const file = id === 'MC04' ? template : id === 'MC05' ? 'docs/acara.md' : 'README.md';
  const conflict = id === 'M18' || id === 'MC05';
  const files = {
    [file]:
      id === 'MC04'
        ? '# Laporan bug\n\n## Ringkasan\nJelaskan masalah.'
        : id === 'MC02'
          ? readme.replace('Menjalankan proyek', 'Intruksi')
          : conflict
            ? '# Acara Klub\n\nJadwal: Sabtu' + (id === 'MC05' ? '\nLokasi: Lab A' : '')
            : ['M02', 'M03', 'M12', 'MC01'].includes(id)
              ? revised
              : readme,
  };
  if (id === 'M06') files['notes.txt'] = 'Catatan internal';
  const c0 = makeCommit('c04a001', 'Inisialisasi repo Web Klub', files);
  const c1 = makeCommit(
    'b18a2d4',
    conflict ? 'Usulkan jadwal Minggu' : 'Perbaiki instruksi README',
    {
      ...files,
      [file]: conflict ? files[file].replace('Sabtu', 'Minggu').replace('Lab A', 'Lab B') : revised,
    },
    [c0.id],
  );
  const c2 = makeCommit(
    'a22e003',
    id === 'M07' ? 'Perbarui catatan proyek' : 'Perbarui README di remote',
    { ...files, [file]: readme + '\n\nLisensi: MIT' },
    [id === 'M07' ? c1.id : c0.id],
  );
  const state = {
    id,
    version: labVersion,
    mode: labMode(id),
    file,
    cloneUrl,
    cloned: id !== 'M04',
    commits: { [c0.id]: c0 },
    initialHead: c0.id,
    initialIds: [c0.id],
    refs: { main: c0.id },
    remote: { main: c0.id },
    tracking: { main: c0.id },
    upstream: { main: 'main' },
    branch: 'main',
    index: { ...files },
    working: { ...files },
    mergeParent: null,
    mergeStaged: false,
    pr: null,
    selections: {},
    seen: [],
    output: [],
    nextId: 1,
  };

  if (id === 'M04') {
    state.refs = {};
    state.working = {};
    state.index = {};
    state.output.push({ message: 'Workspace kosong. Salin URL remote untuk mulai.' });
  }
  if (readmeLabIds.includes(id)) state.working[file] = revised;
  if (id === 'M06') state.working['notes.txt'] = 'Catatan internal\nDraf rapat pekan ini';
  if (id === 'M16')
    state.output.push({
      command: 'git commit -m "Perbaiki README"',
      message: 'Staging area kosong. Pilih perubahan yang akan di-commit.',
      error: true,
    });
  if (existingBranchLabIds.includes(id)) {
    state.commits[c1.id] = c1;
    state.refs['fix/readme'] = c1.id;
    if (['M10', 'M11', 'M14'].includes(id)) {
      state.branch = 'fix/readme';
      state.index = { ...c1.tree };
      state.working = { ...c1.tree };
    }
    if (['M13', 'M14', 'M15'].includes(id)) {
      state.remote['fix/readme'] = c1.id;
      state.tracking['fix/readme'] = c1.id;
      state.upstream['fix/readme'] = 'fix/readme';
    }
  }
  if (id === 'M07' || id === 'M11') {
    state.commits[c2.id] = c2;
    if (id === 'M07') {
      state.commits[c1.id] = c1;
      state.refs.main = c2.id;
      state.index = { ...c2.tree };
      state.working = { ...c2.tree };
    }
    if (id === 'M11') state.remote.main = c2.id;
  }
  if (id === 'M14' || id === 'M15') {
    state.pr = {
      title: 'Perbaiki instruksi README',
      description: 'Menjawab #12',
      base: 'main',
      head: 'fix/readme',
      status: 'open',
      reviewedHead: c1.id,
      reply: '',
      approvedHead: id === 'M15' ? c1.id : null,
    };
  }
  if (conflict) {
    state.commits[c1.id] = c1;
    state.mergeParent = c1.id;
    state.working[file] =
      '<<<<<<< HEAD\n' + files[file] + '\n=======\n' + c1.tree[file] + '\n>>>>>>> perubahan-klub';
  }
  state.initialIds = Object.keys(state.commits);
  return state;
}

export const currentHead = (state) => state.refs[state.branch];
export function changedFiles(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (file) => before[file] !== after[file],
  );
}

export function diffLines(before, after) {
  if (before === after) return '';
  const old = (before ?? '').split('\n');
  const current = (after ?? '').split('\n');
  while (old.length && current.length && old[0] === current[0]) {
    old.shift();
    current.shift();
  }
  while (old.length && current.length && old.at(-1) === current.at(-1)) {
    old.pop();
    current.pop();
  }
  return [...old.map((line) => '- ' + line), ...current.map((line) => '+ ' + line)].join('\n');
}

export function statusOf(state) {
  const head = state.commits[currentHead(state)]?.tree ?? {};
  return {
    staged: changedFiles(head, state.index),
    unstaged: changedFiles(state.index, state.working),
  };
}

function ancestry(state, head) {
  const seen = new Set();
  const remaining = head ? [head] : [];
  while (remaining.length) {
    const id = remaining.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    remaining.push(...(state.commits[id]?.parents ?? []));
  }
  return [...seen];
}

function addCommit(state, message, tree, parents) {
  const id = 'ba' + String(state.nextId++).padStart(5, '0');
  state.commits[id] = makeCommit(id, message, tree, parents);
  return id;
}

function syncWorkspace(state, id) {
  state.index = { ...state.commits[id].tree };
  state.working = { ...state.index };
}

const hasMarkers = (content) => /^(<<<<<<<|=======|>>>>>>>)/m.test(content ?? '');
const hasInstall = (content) => /^npm install\s*$/m.test(content ?? '');
const reviewReady = (content) => /npm install[\s\S]*npm run dev/.test(content ?? '');
const hasExample = (content) => {
  const section = (content ?? '')
    .split(/^## Langkah reproduksi[ \t]*$/im)[1]
    ?.split(/^#{1,6} /m)[0];
  return /^\d+\.\s+.*\bDaftar\b/im.test(section ?? '');
};

function terminal(state, command) {
  const input = command.trim();
  if (state.mode === 'repo') return ['Gunakan panel repo untuk lab ini.', true];
  if (/[\r\n;|&<>]|\$\(|\.\.\/|\\|`/.test(input))
    return ['Gunakan satu perintah Git yang didukung lab.', true];
  const args = input.split(/\s+/);
  const dirty = statusOf(state);
  const head = currentHead(state);
  if (input.startsWith('git clone ')) {
    if (state.cloned || args.length !== 3 || args[2] !== cloneUrl)
      return ['Clone hanya tersedia pada workspace kosong dengan URL pada kartu remote.', true];
    state.cloned = true;
    state.refs.main = state.remote.main;
    syncWorkspace(state, state.refs.main);
    return ['Cloning into web-klub...\nRepo lokal siap. Branch aktif: main.'];
  }
  if (!state.cloned)
    return ['Belum ada repo. Jalankan git clone dengan URL pada kartu remote.', true];

  if (input === 'git status') {
    state.seen.push('status:' + state.branch);
    return [
      'On branch ' +
        state.branch +
        (state.mergeParent ? '\nMerge sedang berlangsung.' : '') +
        (dirty.staged.length ? '\nStaged: ' + dirty.staged.join(', ') : '') +
        (dirty.unstaged.length ? '\nUnstaged: ' + dirty.unstaged.join(', ') : '') +
        (!dirty.staged.length && !dirty.unstaged.length ? '\nWorking tree bersih.' : ''),
    ];
  }
  const diff = input.match(/^git diff( --cached)?(?: -- (\S+))?$/);
  if (diff) {
    const from = diff[1] ? state.commits[head].tree : state.index;
    const to = diff[1] ? state.index : state.working;
    if (diff[2] && !Object.hasOwn(to, diff[2]))
      return ['File tidak tersedia di workspace ini.', true];
    const paths = changedFiles(from, to).filter((path) => !diff[2] || path === diff[2]);
    if (!diff[1]) state.seen.push(...paths.map((path) => 'diff:' + path));
    return [
      paths
        .map((path) => 'diff -- ' + path + '\n' + diffLines(from[path], to[path]))
        .join('\n\n') || 'Tidak ada perbedaan pada lingkup ini.',
    ];
  }
  if (input === 'git log' || input === 'git log --oneline') {
    const ids = ancestry(state, head);
    state.seen.push(...ids.map((id) => 'log:' + id));
    return [ids.map((id) => id + ' ' + state.commits[id].message).join('\n')];
  }
  if (args[0] === 'git' && args[1] === 'add' && args.length === 3) {
    const paths = args[2] === '.' ? Object.keys(state.working) : [args[2]];
    if (paths.some((path) => !Object.hasOwn(state.working, path)))
      return ['File tidak tersedia di workspace ini.', true];
    if (paths.some((path) => hasMarkers(state.working[path])))
      return ['Selesaikan penanda konflik di editor sebelum staging.', true];
    for (const path of paths) state.index[path] = state.working[path];
    if (state.mergeParent && paths.includes(state.file)) state.mergeStaged = true;
    return ['Staging: ' + paths.join(', ')];
  }
  const commit = input.match(/^git commit(?: -m (?:"([^"]+)"|'([^']+)'))?$/);
  if (commit) {
    const message = (commit[1] ?? commit[2] ?? '').trim();
    if (!message && !state.mergeParent)
      return ['Tambahkan pesan dengan git commit -m "Pesan perubahan".', true];
    if (
      state.mergeParent &&
      (!state.mergeStaged || dirty.unstaged.length || Object.values(state.index).some(hasMarkers))
    )
      return ['Selesaikan konflik dan stage isi akhir sebelum commit.', true];
    if (!dirty.staged.length && !state.mergeParent)
      return ['Staging area kosong. Gunakan git status, lalu git add untuk memilih file.', true];
    const parents = state.mergeParent ? [head, state.mergeParent] : [head];
    const id = addCommit(state, message || 'Selesaikan merge conflict', state.index, parents);
    state.refs[state.branch] = id;
    state.mergeParent = null;
    return ['[' + state.branch + ' ' + id + '] ' + state.commits[id].message];
  }
  const switching = input.match(/^git switch( -c)? (\S+)$/);
  if (switching) {
    const [, create, branch] = switching;
    if (state.mergeParent) return ['Selesaikan merge sebelum berpindah branch.', true];
    if (!branches.includes(branch)) return ['Nama branch tidak tersedia di skenario ini.', true];
    if (create ? state.refs[branch] : !state.refs[branch])
      return [
        create ? 'Branch sudah ada.' : 'Branch belum ada. Gunakan git switch -c untuk membuatnya.',
        true,
      ];
    if (create) state.refs[branch] = head;
    if (state.refs[branch] !== head) {
      if (dirty.staged.length || dirty.unstaged.length)
        return ['Perpindahan akan menimpa perubahan lokal. Commit atau reset latihan.', true];
      syncWorkspace(state, state.refs[branch]);
    }
    state.branch = branch;
    return ['Switched to ' + (create ? 'new branch ' : 'branch ') + branch];
  }
  const push = input.match(/^git push(?: (-u )?origin (\S+))?$/);
  if (push) {
    const branch = push[2] ?? state.upstream[state.branch];
    if (!branches.includes(branch) || !state.refs[branch])
      return ['Gunakan git push -u origin diikuti nama branch lokal.', true];
    if (state.remote[branch] && !ancestry(state, state.refs[branch]).includes(state.remote[branch]))
      return ['Push ditolak: riwayat remote tidak dapat dimajukan langsung.', true];
    state.remote[branch] = state.refs[branch];
    state.tracking[branch] = state.refs[branch];
    if (push[1]) state.upstream[branch] = branch;
    return ['origin/' + branch + ' → ' + state.remote[branch]];
  }
  if (input === 'git pull' || input === 'git pull --ff-only') {
    const branch = state.upstream[state.branch];
    const remote = state.remote[branch];
    if (!remote) return ['Branch aktif belum punya upstream. Periksa git status.', true];
    state.tracking[branch] = remote;
    if (remote === head) return ['Already up to date.'];
    if (
      state.mergeParent ||
      dirty.staged.length ||
      dirty.unstaged.length ||
      !ancestry(state, remote).includes(head)
    )
      return ['Tidak bisa fast-forward. Periksa perubahan lokal dan branch aktif.', true];
    state.refs[state.branch] = remote;
    syncWorkspace(state, remote);
    return ['Fast-forward ' + head + ' → ' + remote];
  }
  return ['Perintah belum didukung. Buka petunjuk atau daftar perintah lab.', true];
}

export function prApproved(state) {
  const pr = state.pr;
  if (!pr || pr.status !== 'open') return false;
  const head = state.remote[pr.head];
  if (pr.approvedHead === head) return true;
  if (!pr.reply || head === pr.reviewedHead || !ancestry(state, head).includes(pr.reviewedHead))
    return false;
  const tree = state.commits[head].tree;
  return state.id === 'MC04'
    ? hasExample(tree[template])
    : state.id === 'M14' && reviewReady(tree['README.md']);
}

export function applyAction(state, action) {
  if (action.kind === 'terminal') {
    const [message, error = false] = terminal(state, action.command);
    state.output.push({ command: action.command, message, error });
    return;
  }
  if (
    action.kind === 'edit' &&
    state.mode !== 'repo' &&
    state.cloned &&
    Object.hasOwn(state.working, action.path)
  ) {
    if (
      state.mergeParent &&
      action.path === state.file &&
      action.value !== state.working[action.path]
    )
      state.mergeStaged = false;
    state.working[action.path] = action.value;
  }
  if (action.kind === 'select') state.selections[action.key] = action.value;
  if (action.kind === 'open') {
    if (action.target === 'README.md' && Object.hasOwn(state.remote, action.branch))
      state.seen.push('read:' + action.branch + ':' + state.remote[action.branch]);
    state.seen.push('open:' + action.target);
  }
  if (
    action.kind === 'openPr' &&
    ['M13', 'MC04'].includes(state.id) &&
    !state.pr &&
    action.head !== action.base &&
    branches.includes(action.head) &&
    branches.includes(action.base) &&
    state.remote[action.head] &&
    state.remote[action.base] &&
    action.title.trim()
  ) {
    state.pr = {
      title: action.title.trim(),
      description: action.description,
      base: action.base,
      head: action.head,
      status: 'open',
      reviewedHead: state.remote[action.head],
      reply: '',
      approvedHead: null,
    };
  }
  if (action.kind === 'reply' && state.pr?.status === 'open') state.pr.reply = action.value.trim();
  if (action.kind === 'merge' && prApproved(state)) {
    const pr = state.pr;
    const head = state.remote[pr.head];
    const base = state.remote[pr.base];
    const shared = ancestry(state, head).find((id) => ancestry(state, base).includes(id));
    const baseTree = state.commits[base].tree;
    const headTree = state.commits[head].tree;
    const ancestorTree = state.commits[shared]?.tree ?? {};
    const incoming = changedFiles(ancestorTree, headTree);
    if (
      incoming.some(
        (file) => ancestorTree[file] !== baseTree[file] && baseTree[file] !== headTree[file],
      )
    )
      return;
    const merged = { ...baseTree };
    for (const file of incoming) {
      if (Object.hasOwn(headTree, file)) merged[file] = headTree[file];
      else delete merged[file];
    }
    state.remote[pr.base] = addCommit(state, 'Merge: ' + pr.title, merged, [base, head]);
    pr.status = 'merged';
  }
}

export function replay(id, actions) {
  const state = initialState(id);
  for (const action of actions) applyAction(state, action);
  return state;
}

export function validAction(action) {
  if (!action || typeof action !== 'object' || Array.isArray(action)) return false;
  const str = (key, limit) => typeof action[key] === 'string' && action[key].length <= limit;
  switch (action.kind) {
    case 'terminal':
      return str('command', 256);
    case 'edit':
      return str('path', 128) && str('value', 4096);
    case 'open':
      return str('target', 128) && str('branch', 64);
    case 'select':
      return (
        str('key', 40) &&
        !['__proto__', 'constructor', 'prototype'].includes(action.key) &&
        str('value', 128)
      );
    case 'openPr':
      return str('head', 64) && str('base', 64) && str('title', 120) && str('description', 600);
    case 'reply':
      return str('value', 600);
    case 'merge':
      return true;
    default:
      return false;
  }
}

export function evaluateLab(state) {
  const fixtureId = (id) => state.fixtureIds?.[id] ?? id;
  const saw = (target) => state.seen.includes(target);
  const opened = (target) => saw('open:' + target);
  const picked = (key, value) => state.selections[key] === value;
  const head = currentHead(state);
  const commit = state.commits[head];
  const newCommits = Object.keys(state.commits).filter((id) => !state.initialIds.includes(id));
  const content = commit?.tree[state.file];
  const parent = state.commits[commit?.parents[0]];
  const onlyReadme =
    newCommits.includes(head) &&
    parent &&
    changedFiles(parent.tree, commit.tree).join() === 'README.md';
  const pr = state.pr;
  const readmeOpened = opened('README.md');
  let passed;
  let feedback;
  switch (state.id) {
    case 'M01':
      passed = picked('version', 'Git') && picked('discussion', 'GitHub');
      feedback = 'Pasangkan kartu riwayat versi dan diskusi tim dengan alat yang tepat.';
      break;
    case 'M02':
    case 'MC01':
      passed =
        readmeOpened &&
        picked('run', 'npm run dev') &&
        (state.id === 'M02' || (opened('#3') && opened('#7')));
      feedback =
        'Periksa README dan pilih perintah yang tertulis. Untuk misi, buka juga issue #3 dan PR #7.';
      break;
    case 'M03':
      passed = readmeOpened && opened('#3') && opened('#7');
      feedback = 'Buka README.md di Code, issue #3 di Issues, dan PR #7 di Pull Requests.';
      break;
    case 'M04':
      passed = state.cloned && state.refs.main === state.initialHead && state.branch === 'main';
      feedback = 'Salin repo dari URL yang tertera. Pastikan branch main aktif.';
      break;
    case 'M05':
      passed = saw('status:main') && saw('diff:README.md');
      feedback = 'Jalankan git status dan buka diff README.md.';
      break;
    case 'M06':
      passed =
        newCommits.length === 1 &&
        onlyReadme &&
        content === revised &&
        state.index['notes.txt'] === commit.tree['notes.txt'] &&
        state.working['notes.txt'] !== commit.tree['notes.txt'];
      feedback =
        newCommits.length && !onlyReadme
          ? 'Commit berisi file tambahan. Reset latihan lalu pilih README.md saja.'
          : 'Buat satu commit berisi perbaikan README dan biarkan perubahan notes.txt di working tree.';
      break;
    case 'M07':
      passed = saw('log:' + fixtureId('b18a2d4')) && picked('commit', fixtureId('b18a2d4'));
      feedback = 'Tampilkan riwayat dan pilih ID commit yang pesannya “Perbaiki instruksi README”.';
      break;
    case 'M08':
      passed = picked('main', state.initialHead) && picked('work', state.refs['fix/readme']);
      feedback = 'Baca label pada grafik lalu pilih commit yang ditunjuk setiap branch.';
      break;
    case 'M09':
      passed =
        state.branch === 'fix/readme' && head === state.initialHead && saw('status:fix/readme');
      feedback = 'Buat dan aktifkan fix/readme, lalu konfirmasi dengan git status.';
      break;
    case 'M10':
      passed = picked('local', 'Ya') && picked('remote', 'Tidak');
      feedback = 'Bandingkan branch pada panel Lokal dan Remote.';
      break;
    case 'M11':
      passed =
        state.remote['fix/readme'] === fixtureId('b18a2d4') &&
        state.refs.main === fixtureId('a22e003') &&
        state.branch === 'main';
      feedback = 'Push fix/readme, pindah ke main, lalu sinkronkan main dari remote.';
      break;
    case 'M12':
      passed =
        opened('#12') && picked('install', 'Ya') && picked('start', 'Ya') && !picked('logo', 'Ya');
      feedback = 'Buka issue #12 dan tandai hanya pekerjaan yang diminta.';
      break;
    case 'M13':
      passed = pr?.base === 'main' && pr.head === 'fix/readme' && /#12\b/.test(pr.description);
      feedback =
        'Buka PR dari fix/readme menuju main, beri judul dan rujuk issue #12 di deskripsi.';
      break;
    case 'M14':
      passed = opened('diff') && opened('review') && prApproved(state);
      feedback =
        'Baca diff dan review. Tambah npm install sebelum npm run dev, commit, push, dan balas review.';
      break;
    case 'M15':
      passed = pr?.status === 'merged' && saw('read:main:' + state.remote.main);
      feedback = 'Merge PR, lalu buka README.md pada main setelah merge.';
      break;
    case 'M16':
      passed = onlyReadme && content === revised;
      feedback = 'Stage README.md dan buat commit dengan pesan yang menjelaskan perbaikan.';
      break;
    case 'M17':
      passed =
        onlyReadme &&
        content === revised &&
        state.branch === 'fix/readme' &&
        state.refs.main === state.initialHead;
      feedback =
        'Bawa perubahan ke fix/readme dan commit di sana. Jika main sudah berubah, reset latihan.';
      break;
    case 'M18':
    case 'MC05':
      passed =
        !state.mergeParent &&
        commit?.parents.length === 2 &&
        !hasMarkers(content) &&
        /^Jadwal: Sabtu\s*$/m.test(content) &&
        !/^Jadwal: Minggu\s*$/m.test(content) &&
        (state.id === 'M18' || /^Lokasi: Lab A\s*$/m.test(content));
      feedback =
        'Simpan isi akhir sesuai tugas, hapus penanda konflik, stage, lalu selesaikan merge.';
      break;
    case 'MC02':
      passed =
        onlyReadme &&
        /\bInstruksi\b/.test(content) &&
        !/\bIntruksi\b/.test(content) &&
        saw('log:' + head) &&
        picked('commit', head);
      feedback = 'Perbaiki typo, commit hanya README, lalu pilih commit baru dari riwayat.';
      break;
    case 'MC03':
      passed =
        state.branch === 'fix/readme' &&
        state.refs.main === state.initialHead &&
        onlyReadme &&
        hasInstall(content) &&
        state.remote['fix/readme'] === head;
      feedback = 'Tambahkan npm install di README pada fix/readme, commit, dan push branch itu.';
      break;
    case 'MC04':
      passed =
        opened('#21') &&
        opened('review') &&
        pr?.status === 'merged' &&
        pr.base === 'main' &&
        pr.head === 'fix/issue-template' &&
        /#21\b/.test(pr.description) &&
        hasExample(state.commits[state.remote.main].tree[template]);
      feedback =
        'Periksa issue, arah PR, review, dan hasil merge. Template harus berisi heading dan contoh langkah dengan tombol Daftar.';
      break;
    default:
      feedback = 'Lab tidak tersedia.';
  }
  return { passed: Boolean(passed), feedback: passed ? 'Target lab tercapai.' : feedback };
}
