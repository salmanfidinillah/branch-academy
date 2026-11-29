// A small, browser-only Git model for the visual playground. Never executes shell input.
export const gitScenarios = [
  {
    id: 'commit',
    title: 'Commit pertama',
    description: 'Dari perubahan file menjadi riwayat.',
    steps: [
      {
        action: 'status',
        command: 'git status',
        title: 'Cari tahu apa yang berubah',
        hint: 'Ketik git status untuk memeriksa file di repository.',
        explanation: 'Git menemukan index.html yang belum disimpan ke commit.',
      },
      {
        action: 'stage',
        command: 'git add index.html',
        title: 'Pilih perubahan yang akan disimpan',
        hint: 'Ketik git add index.html. Perhatikan file berpindah ke staging.',
        explanation: 'Salinan perubahan masuk ke staging. File aslinya tetap di direktori kerja.',
      },
      {
        action: 'commit',
        command: 'git commit -m "Halaman awal"',
        title: 'Buat commit pertamamu',
        hint: 'Ketik git commit -m "Halaman awal". Pesannya boleh kamu ganti.',
        explanation: 'Commit menyimpan snapshot dari staging. Sekarang perubahan punya riwayat.',
      },
    ],
  },
  {
    id: 'branch',
    title: 'Branch & merge',
    description: 'Bekerja terpisah, lalu gabungkan.',
    steps: [
      {
        action: 'branch',
        command: 'git switch -c fitur',
        title: 'Mulai di branch baru',
        hint: 'Ketik git switch -c fitur. HEAD akan mengikuti branch fitur.',
        explanation: 'Branch fitur dibuat dari main. Keduanya masih menunjuk ke commit yang sama.',
      },
      {
        action: 'edit',
        title: 'Ubah halaman di branch fitur',
        branch: 'fitur',
        hint: 'Ubah isi index.html di editor sebelah, lalu pilih Simpan file.',
        explanation: 'Isi file berubah di direktori kerja. Belum ada commit baru.',
      },
      {
        action: 'stage',
        command: 'git add index.html',
        title: 'Masukkan perubahan ke staging',
        branch: 'fitur',
        hint: 'Ketik git add index.html untuk memilih salinan file terbaru.',
        explanation: 'Perubahan judul siap masuk ke commit.',
      },
      {
        action: 'commit',
        command: 'git commit -m "Perbarui judul"',
        title: 'Simpan perubahan pada fitur',
        branch: 'fitur',
        hint: 'Ketik git commit -m "Perbarui judul". Pesan commit bebas.',
        explanation: 'Branch fitur maju ke commit baru. main tetap pada commit awal.',
      },
      {
        action: 'switch',
        command: 'git switch main',
        title: 'Lihat kembali versi main',
        hint: 'Ketik git switch main. Amati isi file yang kembali seperti semula.',
        explanation:
          'HEAD berpindah ke main. Perubahan fitur tidak hilang; masih ada di branch fitur.',
      },
      {
        action: 'merge',
        command: 'git merge fitur',
        title: 'Bawa hasil fitur ke main',
        hint: 'Ketik git merge fitur untuk menggabungkan perubahan.',
        explanation:
          'main maju mengikuti fitur (fast-forward). Tidak perlu commit merge karena main belum bercabang lebih jauh.',
      },
    ],
  },
  {
    id: 'push',
    title: 'Kirim ke GitHub',
    description: 'Commit lokal belum tentu ada di GitHub.',
    steps: [
      {
        action: 'status',
        command: 'git status',
        title: 'Bandingkan lokal dengan GitHub',
        hint: 'Ketik git status. main lokal sudah di C2, remote masih di C1.',
        explanation:
          'Ada satu commit lokal yang belum dikirim. Commit dan push adalah dua tindakan berbeda.',
      },
      {
        action: 'push',
        command: 'git push origin main',
        title: 'Kirim commit lokal',
        hint: 'Ketik git push origin main. Lihat penanda GitHub berpindah ke C2.',
        explanation:
          'Riwayat remote sekarang mengikuti main lokal. Ini simulasi; akun GitHub asli tidak diakses.',
      },
    ],
  },
];
const original = '<h1>Halo, Branch!</h1>';
export function createGitDemo(id) {
  const commits =
    id === 'commit'
      ? []
      : [{ id: 'C1', parent: null, content: original, lane: 'main', message: 'Halaman awal' }];
  if (id === 'push')
    commits.push({
      id: 'C2',
      parent: 'C1',
      content: '<h1>Belajar Git bersama</h1>',
      lane: 'main',
      message: 'Perbarui judul',
    });
  return {
    active: 'main',
    branches: { main: commits.at(-1)?.id ?? null },
    commits,
    working: commits.at(-1)?.content ?? original,
    staged: null,
    remote: id === 'push' ? 'C1' : null,
  };
}
const head = (s) => s.commits.find((c) => c.id === s.branches[s.active]);
export function editGitFile(previous, content) {
  if (typeof content !== 'string' || !content.trim() || content.length > 2000)
    throw Error('Isi file harus 1–2.000 karakter.');
  return { ...structuredClone(previous), working: content };
}
export function runGitCommand(previous, input) {
  const state = structuredClone(previous);
  const fail = (text) => ({ state: previous, ok: false, action: null, output: text });
  if (typeof input !== 'string' || input.length > 250)
    return fail('Perintah terlalu panjang. Gunakan satu perintah Git dasar.');
  const command = input.trim();
  if (!command) return fail('Ketik perintah setelah tanda $.');
  if (command === 'help')
    return {
      state: previous,
      ok: true,
      action: 'help',
      output:
        'Perintah tersedia: git status, git add index.html, git commit -m "pesan", git switch -c fitur, git switch main, git merge fitur, git push origin main. Tidak mendukung shell atau Git lengkap.',
    };
  const status = () =>
    state.staged !== null
      ? 'Changes to be committed:\n  modified: index.html'
      : state.working !== head(state)?.content
        ? 'Changes not staged for commit:\n  modified: index.html'
        : 'nothing to commit, working tree clean';
  if (command === 'git status')
    return {
      state,
      ok: true,
      action: 'status',
      output: `On branch ${state.active}\n${status()}${state.remote && state.active === 'main' && state.remote !== state.branches.main ? '\nYour branch is ahead of origin/main.' : ''}`,
    };
  let action, output;
  if (/^git\s+add\s+(?:index\.html|\.)$/.test(command)) {
    if (state.working === head(state)?.content) {
      state.staged = null;
      return {
        state,
        ok: true,
        action: 'stage',
        output: 'Tidak ada perubahan baru untuk di-staging.',
      };
    }
    state.staged = state.working;
    action = 'stage';
    output = 'Perubahan index.html masuk ke staging.';
  } else if (/^git\s+commit\s+-m\s+/.test(command)) {
    const message = command.match(/^git\s+commit\s+-m\s+(?:"([^"\r\n]+)"|'([^'\r\n]+)')$/);
    if (!message)
      return fail('Gunakan pesan di dalam tanda kutip, misalnya git commit -m "Halaman awal".');
    if (state.staged === null)
      return fail('Belum ada perubahan di staging. Ketik git add index.html lebih dulu.');
    if (state.commits.length >= 10)
      return fail('Batas demo 10 commit. Pilih Ulangi untuk memulai kembali.');
    const id = 'C' + (state.commits.length + 1);
    state.commits.push({
      id,
      parent: state.branches[state.active],
      content: state.staged,
      lane: state.active,
      message: message[1] ?? message[2],
    });
    state.branches[state.active] = id;
    state.staged = null;
    action = 'commit';
    output = `[${state.active} ${id}] ${message[1] ?? message[2]}\n1 file changed`;
  } else if (/^git\s+switch\s+/.test(command)) {
    const match = command.match(/^git\s+switch\s+(-c\s+)?([a-z][a-z0-9-]{0,23})$/);
    if (!match)
      return fail(
        'Contoh: git switch -c fitur atau git switch main. Nama branch: huruf, angka, tanda hubung.',
      );
    if (state.staged !== null || state.working !== head(state)?.content)
      return fail('Simpan perubahan dengan add dan commit sebelum berpindah branch.');
    const name = match[2];
    if (match[1]) {
      if (Object.hasOwn(state.branches, name)) return fail(`Branch ${name} sudah ada.`);
      if (Object.keys(state.branches).length >= 4)
        return fail('Batas demo 4 branch. Ulangi skenario untuk mencoba lagi.');
      state.branches[name] = state.branches[state.active];
      action = 'branch';
    } else {
      if (!Object.hasOwn(state.branches, name))
        return fail(`Branch ${name} belum ada. Buat dengan git switch -c ${name}.`);
      action = 'switch';
    }
    state.active = name;
    state.working = head(state).content;
    output = `Switched to ${match[1] ? 'a new branch ' : ''}'${name}'`;
  } else if (/^git\s+merge\s+/.test(command)) {
    const match = command.match(/^git\s+merge\s+([a-z][a-z0-9-]{0,23})$/);
    if (!match || !Object.hasOwn(state.branches, match[1]))
      return fail('Branch tujuan tidak ditemukan. Pada latihan ini gunakan git merge fitur.');
    if (state.staged !== null || state.working !== head(state)?.content)
      return fail('Simpan perubahan lokal sebelum merge.');
    const target = state.branches[match[1]];
    let ancestor = target;
    while (ancestor && ancestor !== state.branches[state.active])
      ancestor = state.commits.find((c) => c.id === ancestor)?.parent;
    if (target === state.branches[state.active])
      return { state, ok: true, action: 'noop', output: 'Already up to date.' };
    if (!ancestor)
      return fail(
        'Riwayat ini memerlukan merge lanjutan. Demo dasar hanya mendukung fast-forward; pilih Ulangi.',
      );
    state.branches[state.active] = target;
    state.working = head(state).content;
    action = 'merge';
    output = `Fast-forward → ${target}\nindex.html diperbarui.`;
  } else if (command === 'git push origin main') {
    if (!state.branches.main) return fail('main belum memiliki commit untuk dikirim.');
    state.remote = state.branches.main;
    action = 'push';
    output = `To github.com/contoh/website.git\nmain → origin/main (${state.remote})\nSimulasi selesai; tidak ada unggahan sungguhan.`;
  } else
    return fail(
      'Perintah belum didukung di demo dasar. Ketik help atau lihat petunjuk di atas terminal.',
    );
  return { state, ok: true, action, output };
}
export function goalReached(step, result) {
  if (!step || !result.ok || step.action !== result.action) return false;
  const s = result.state;
  if (step.branch && s.active !== step.branch) return false;
  if (step.action === 'stage') return s.staged !== null;
  if (step.action === 'branch') return s.active === 'fitur';
  if (step.action === 'switch') return s.active === 'main';
  if (step.action === 'merge') return s.active === 'main' && s.branches.main === s.branches.fitur;
  return true;
}
