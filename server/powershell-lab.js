import { fileURLToPath } from 'node:url';
import {
  applyAction,
  changedFiles,
  currentHead,
  evaluateLab,
  prApproved,
  validAction,
} from '../shared/simulator.js';
import { localCloneName, powerChecks } from '../shared/powershell.js';
import {
  editGitFile,
  exec,
  execOptions,
  makeGitWorkspace,
  mergeGitPullRequest,
  refreshGitState,
  removeGitWorkspace,
  runGit,
} from './git-sandbox.js';

const script = fileURLToPath(new URL('./powershell-runner.ps1', import.meta.url));
const idleLimit = 30 * 60 * 1000;
const error = (status, message) => Object.assign(new Error(message), { status, public: true });
const knownFiles = [
  'README.md',
  'notes.txt',
  'docs/acara.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
];
const branches = ['main', 'fix/readme', 'fix/issue-template'];
const mutations = ['add', 'restore', 'commit', 'switch', 'push', 'pull'];
const gitJob = (...args) => ({ kind: 'git', args });

export function parseLabCommand(input, files = knownFiles) {
  if (typeof input !== 'string' || input.length > 180 || /[\r\n\0;&|<>]|[\u0060]|\$\(/.test(input))
    return null;
  const command = input.trim();
  const parts = command.split(/[ \t]+/);
  const file = (value) => value && files.find((name) => name.toLowerCase() === value.toLowerCase());
  if (/^get-location$/i.test(command)) return { kind: 'location' };
  if (/^get-childitem$/i.test(command)) return { kind: 'list' };
  if (parts.length === 2 && parts[0].toLowerCase() === 'get-content' && file(parts[1])) {
    return { kind: 'read', file: file(parts[1]) };
  }
  if (parts[0].toLowerCase() !== 'git') return null;
  const [, verb, ...args] = parts;
  const flags = args.join(' ');
  switch (verb?.toLowerCase()) {
    case 'clone':
      return args.length === 1 &&
        [localCloneName, 'https://git.branch-academy.example/web-klub.git'].includes(args[0])
        ? { kind: 'clone' }
        : null;
    case 'status':
      return ['', '--short'].includes(flags) ? gitJob('status', ...args) : null;
    case 'log':
      return ['', '--oneline'].includes(flags) ? gitJob('log', ...args) : null;
    case 'branch':
      return ['', '--list', '-a', '-r'].includes(flags) ? gitJob('branch', ...args) : null;
    case 'remote':
      return flags === '-v' ? gitJob('remote', '-v') : null;
    case 'diff': {
      const diff = /^(?:(--cached|--staged)(?: |$))?(?:-- (\S+))?$/.exec(flags);
      if (!diff || (diff[2] && !file(diff[2]))) return null;
      return gitJob(
        'diff',
        '--no-ext-diff',
        '--no-textconv',
        ...(diff[1] ? ['--cached'] : []),
        ...(diff[2] ? ['--', file(diff[2])] : []),
      );
    }
    case 'add':
      return args.length === 1 && (args[0] === '.' || file(args[0]))
        ? gitJob('add', '--', file(args[0]) ?? '.')
        : null;
    case 'restore':
      return args.length === 2 && args[0] === '--staged' && file(args[1])
        ? gitJob('restore', '--staged', '--', file(args[1]))
        : null;
    case 'commit': {
      if (!args.length) return gitJob('commit', '--no-edit');
      const match = /^git[ \t]+commit[ \t]+-m[ \t]+(?:"([^"]{1,100})"|'([^']{1,100})')$/i.exec(
        command,
      );
      const message = (match?.[1] ?? match?.[2] ?? '').trim();
      return message ? gitJob('commit', '--message=' + message) : null;
    }
    case 'switch':
      return (args.length === 1 || (args.length === 2 && args[0] === '-c')) &&
        branches.includes(args.at(-1))
        ? gitJob('switch', ...args)
        : null;
    case 'push':
      return !args.length || /^(?:-u )?origin (main|fix\/readme|fix\/issue-template)$/.test(flags)
        ? gitJob('push', ...args)
        : null;
    case 'pull':
      return ['', '--ff-only'].includes(flags) ? gitJob('pull', '--ff-only') : null;
    default:
      return null;
  }
}

async function execute(instance, job) {
  const safeJob =
    job.kind === 'git' ? { ...job, args: ['--no-pager', '--literal-pathspecs', ...job.args] } : job;
  const cwd = instance.state.cloned ? instance.repo : instance.workspace;
  const options = {
    ...execOptions,
    cwd,
    env: { ...instance.env, BRANCH_LAB_JOB: JSON.stringify(safeJob) },
  };
  const clean = (output) => {
    for (const [path, label] of [
      [instance.origin, localCloneName],
      [instance.repo, 'web-klub'],
      [instance.workspace, 'workspace'],
      [instance.directory, 'workspace'],
    ]) {
      output = output.replaceAll(path, label).replaceAll(path.replaceAll('\\', '/'), label);
    }
    return output.replaceAll('\r\n', '\n').trimEnd();
  };
  try {
    const { stdout, stderr } = await exec(
      'pwsh',
      ['-NoProfile', '-NonInteractive', '-File', script],
      options,
    );
    return {
      output: clean(stdout + (stderr ? '\n' + stderr : '')) || 'Perintah selesai.',
      exitCode: 0,
    };
  } catch (failure) {
    if (typeof failure.code !== 'number')
      throw error(503, 'PowerShell tidak dapat menyelesaikan perintah. Coba lagi.');
    return {
      output:
        clean((failure.stdout ?? '') + '\n' + (failure.stderr ?? '')).trimStart() ||
        'Perintah Git gagal.',
      exitCode: failure.code,
    };
  }
}

async function recordEvidence(instance, job) {
  const { state, evidence } = instance;
  if (job.kind === 'read' && job.file === 'README.md') {
    evidence.add('readme');
    if (state.refs[state.branch] === state.remote.main)
      applyAction(state, { kind: 'open', target: 'README.md', branch: 'main' });
  }
  if (job.kind !== 'git') return;
  switch (job.args[0]) {
    case 'status':
      state.seen.push('status:' + state.branch);
      break;
    case 'diff': {
      if (job.args.includes('--cached')) break;
      const only = job.args.includes('--') ? job.args.at(-1) : null;
      state.seen.push(
        ...changedFiles(state.index, state.working)
          .filter((path) => !only || path === only)
          .map((path) => 'diff:' + path),
      );
      break;
    }
    case 'log': {
      const { stdout } = await runGit(instance, ['rev-list', 'HEAD']);
      state.seen.push(
        ...stdout
          .trim()
          .split(/\r?\n/)
          .map((id) => 'log:' + id),
      );
      evidence.add('history');
      break;
    }
    case 'branch':
      evidence.add('branches');
      break;
    case 'pull':
      if (
        state.pr?.status === 'merged' &&
        state.branch === 'main' &&
        currentHead(state) === state.remote.main
      )
        evidence.add('merged-main');
      break;
  }
  state.seen = [...new Set(state.seen)];
}

export async function createPowerShellLab() {
  let version;
  try {
    const [ps] = await Promise.all([
      exec('pwsh', ['-NoProfile', '-NonInteractive', '-Version'], execOptions),
      exec('git', ['--version'], execOptions),
    ]);
    version = ps.stdout.trim();
  } catch {
    console.warn('Lab PowerShell tidak aktif. Pastikan pwsh dan Git tersedia di PATH.');
    return null;
  }
  const rooms = new Map();
  const discard = (instance) => instance && removeGitWorkspace(instance.directory).catch(() => {});
  const drop = (key, room) => {
    rooms.delete(key);
    return discard(room.instance);
  };
  const sweep = () => {
    const now = Date.now();
    for (const [key, room] of rooms)
      if (!room.queued && now - room.lastUse > idleLimit) void drop(key, room);
  };
  const timer = setInterval(sweep, 60_000).unref();

  const run = async (uid, id, task, create = false) => {
    sweep();
    const key = uid + ':' + id;
    let room = rooms.get(key);
    if (!room && create) {
      if (rooms.size >= 8) {
        const oldest = [...rooms]
          .filter(([, candidate]) => !candidate.queued)
          .sort((a, b) => a[1].lastUse - b[1].lastUse)[0];
        if (!oldest) throw error(429, 'Workspace PowerShell sedang penuh. Coba lagi nanti.');
        void drop(...oldest);
      }
      room = { pending: Promise.resolve(), queued: 0, lastUse: Date.now(), instance: null };
      rooms.set(key, room);
    }
    if (!room) throw error(409, 'Workspace sudah berakhir. Klik Reset repo untuk memulai lagi.');
    if (room.queued >= 3) throw error(429, 'Tunggu perintah sebelumnya selesai.');
    room.queued++;
    const operation = room.pending.then(() => task(room));
    room.pending = operation.catch(() => {});
    try {
      return await operation;
    } finally {
      room.queued--;
      room.lastUse = Date.now();
      if (!room.instance && !room.queued) rooms.delete(key);
    }
  };

  const active = (room) => {
    if (!room.instance) throw error(409, 'Mulai workspace PowerShell dulu.');
    return room.instance;
  };
  const view = (instance) => ({ version, state: instance.state });

  return {
    async close() {
      clearInterval(timer);
      const current = [...rooms.values()];
      rooms.clear();
      await Promise.all(
        current.map(async (room) => {
          await room.pending;
          await discard(room.instance);
        }),
      );
    },
    start(uid, id = 'M06', reset = false) {
      return run(
        uid,
        id,
        async (room) => {
          if (!room.instance || reset) {
            const replacement = await makeGitWorkspace(id);
            const previous = room.instance;
            room.instance = replacement;
            await discard(previous);
          }
          return view(room.instance);
        },
        true,
      );
    },
    command(uid, command, id = 'M06') {
      // Reject shell syntax before entering the workspace queue.
      if (!parseLabCommand(command))
        throw error(400, 'Perintah di luar latihan. Lihat daftar perintah yang didukung.');
      return run(uid, id, async (room) => {
        const instance = active(room);
        const { state } = instance;
        const job = parseLabCommand(command, instance.files);
        if (!job) throw error(400, 'File atau perintah tidak tersedia di repo latihan ini.');
        if (job.kind === 'clone' && state.cloned)
          throw error(409, 'Repo lokal sudah tersedia. Reset repo untuk mengulangi clone.');
        if (!state.cloned && ['git', 'read'].includes(job.kind))
          throw error(409, 'Clone repo latihan terlebih dahulu.');
        if (
          job.kind === 'git' &&
          job.args[0] === 'commit' &&
          job.args[1] === '--no-edit' &&
          !state.mergeParent
        ) {
          throw error(400, 'Isi pesan commit dengan git commit -m "Pesan perubahan".');
        }
        const result = await execute(
          instance,
          job.kind === 'clone'
            ? gitJob('clone', '--no-hardlinks', '--', instance.origin, 'web-klub')
            : job,
        );
        if (job.kind === 'clone' && result.exitCode === 0) state.cloned = true;
        if (
          state.cloned &&
          (job.kind === 'clone' || (job.kind === 'git' && mutations.includes(job.args[0])))
        ) {
          await refreshGitState(instance);
        }
        if (result.exitCode === 0) await recordEvidence(instance, job);
        return { ...result, state };
      });
    },
    action(uid, id, action) {
      if (!validAction(action) || action.kind === 'terminal')
        throw error(400, 'Aksi panel repo tidak didukung.');
      return run(uid, id, async (room) => {
        const instance = active(room);
        if (action.kind === 'edit') {
          if (
            instance.state.mode === 'repo' ||
            !(await editGitFile(instance, action.path, action.value))
          )
            throw error(400, 'File ini tidak tersedia di editor latihan.');
        } else if (action.kind === 'merge') {
          if (!prApproved(instance.state)) throw error(409, 'Pull request belum siap di-merge.');
          await mergeGitPullRequest(instance);
        } else {
          applyAction(instance.state, action);
        }
        return view(instance);
      });
    },
    evaluate(uid, id = 'M06') {
      return run(uid, id, (room) => {
        const instance = active(room);
        const outcome = evaluateLab(instance.state);
        if (!outcome.passed) return outcome;
        const required = powerChecks[id];
        return required && !instance.evidence.has(required.evidence)
          ? { passed: false, feedback: required.detail + ' Gunakan ' + required.command + '.' }
          : outcome;
      });
    },
  };
}
