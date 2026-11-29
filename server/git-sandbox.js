import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { initialState } from '../shared/simulator.js';
import { localCloneName } from '../shared/powershell.js';

export const exec = promisify(execFile);
export const execOptions = {
  windowsHide: true,
  timeout: 8000,
  maxBuffer: 128 * 1024,
  encoding: 'utf8',
};
const prefix = 'branch-academy-pwsh-';
const temp = resolve(tmpdir());
const gitPrefix = ['--no-pager', '--literal-pathspecs'];

export async function removeGitWorkspace(directory) {
  const absolute = resolve(directory);
  if (dirname(absolute) !== temp || !basename(absolute).startsWith(prefix))
    throw new Error('Path workspace di luar direktori sementara.');
  await rm(absolute, { recursive: true, force: true, maxRetries: 2 });
}

function environment(directory, hooks, config) {
  const base = Object.fromEntries(
    Object.entries(process.env).filter(([key]) =>
      /^(path|pathext|systemroot|windir|comspec|lang|lc_all)$/i.test(key),
    ),
  );
  const settings = {
    'core.hooksPath': hooks,
    'core.autocrlf': 'false',
    'commit.gpgSign': 'false',
    'core.fsmonitor': 'false',
    'color.ui': 'false',
    'core.attributesFile': config,
    'gc.auto': '0',
  };
  const configEnv = Object.fromEntries(
    Object.entries(settings).flatMap(([key, value], index) => [
      ['GIT_CONFIG_KEY_' + index, key],
      ['GIT_CONFIG_VALUE_' + index, value],
    ]),
  );
  return {
    ...base,
    TEMP: directory,
    TMP: directory,
    TMPDIR: directory,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_ATTR_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: config,
    GIT_TEMPLATE_DIR: hooks,
    GIT_TERMINAL_PROMPT: '0',
    GIT_ALLOW_PROTOCOL: 'file',
    GIT_AUTHOR_NAME: 'Branch Academy',
    GIT_AUTHOR_EMAIL: 'lab@branch-academy.invalid',
    GIT_COMMITTER_NAME: 'Branch Academy',
    GIT_COMMITTER_EMAIL: 'lab@branch-academy.invalid',
    GIT_CONFIG_COUNT: String(Object.keys(settings).length),
    ...configEnv,
  };
}

export function runGit(instance, args, { bare = false, cwd, env } = {}) {
  return exec('git', [...gitPrefix, ...(bare ? ['--git-dir=' + instance.origin] : []), ...args], {
    ...execOptions,
    cwd: cwd ?? (bare ? instance.directory : instance.repo),
    env: { ...instance.env, ...env },
  });
}

async function writeWorkingFile(instance, path, content) {
  const target = join(instance.repo, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
}

export async function editGitFile(instance, path, content) {
  if (!instance.state.cloned || !instance.files.includes(path)) return false;
  await writeWorkingFile(instance, path, content.replaceAll('\r\n', '\n'));
  instance.state.working[path] = content.replaceAll('\r\n', '\n');
  return true;
}

async function seedCommit(instance, message, contents, parents = []) {
  const env = { GIT_INDEX_FILE: join(instance.directory, 'seed-index') };
  const bare = (args) => runGit(instance, args, { bare: true, env });
  const blobFile = join(instance.directory, 'seed-blob');
  await bare(['read-tree', '--empty']);
  for (const [path, content] of Object.entries(contents)) {
    await writeFile(blobFile, content);
    const blob = (await bare(['hash-object', '-w', '--', blobFile])).stdout.trim();
    await bare(['update-index', '--add', '--cacheinfo', '100644,' + blob + ',' + path]);
  }
  const tree = (await bare(['write-tree'])).stdout.trim();
  const id = (
    await bare(['commit-tree', tree, ...parents.flatMap((parent) => ['-p', parent]), '-m', message])
  ).stdout.trim();
  instance.state.commits[id] = { id, message, tree: { ...contents }, parents };
  return id;
}

const mapRefs = (refs, ids) =>
  Object.fromEntries(Object.entries(refs).map(([ref, id]) => [ref, ids[id]]));

export async function makeGitWorkspace(id) {
  const seed = initialState(id);
  const directory = await mkdtemp(join(temp, prefix));
  const workspace = join(directory, 'workspace');
  const repo = join(workspace, 'web-klub');
  const origin = join(directory, localCloneName);
  const hooks = join(directory, 'hooks');
  const config = join(directory, 'empty.gitconfig');
  const state = { ...seed, cloneUrl: localCloneName, commits: {}, fixtureIds: {}, output: [] };
  const instance = {
    directory,
    workspace,
    repo,
    origin,
    state,
    env: environment(directory, hooks, config),
    files: Object.keys(seed.commits[seed.initialHead].tree),
    evidence: new Set(),
  };
  try {
    await Promise.all([mkdir(workspace), mkdir(hooks), writeFile(config, '')]);
    await runGit(instance, ['init', '--bare', '--initial-branch=main', origin], { cwd: directory });

    // Conflict exercises need two divergent tips. The simulator represents the conflict
    // directly, so the real fixture adds the common ancestor that Git needs.
    const ancestor = seed.mergeParent
      ? await seedCommit(instance, 'Versi awal jadwal', {
          [seed.file]: '# Acara Klub\n\nJadwal: Jumat' + (id === 'MC05' ? '\nLokasi: Aula' : ''),
        })
      : null;
    const seedFixture = async (id) => {
      if (state.fixtureIds[id]) return state.fixtureIds[id];
      const commit = seed.commits[id];
      const parents = [];
      if (ancestor) parents.push(ancestor);
      else for (const parent of commit.parents) parents.push(await seedFixture(parent));
      const hash = await seedCommit(instance, commit.message, commit.tree, parents);
      state.fixtureIds[id] = hash;
      return hash;
    };
    for (const id of Object.keys(seed.commits)) await seedFixture(id);
    state.initialHead = state.fixtureIds[seed.initialHead];
    state.initialIds = Object.keys(state.commits);
    state.refs = mapRefs(seed.refs, state.fixtureIds);
    state.remote = mapRefs(seed.remote, state.fixtureIds);
    state.tracking = mapRefs(seed.tracking, state.fixtureIds);
    state.mergeParent = seed.mergeParent ? state.fixtureIds[seed.mergeParent] : null;
    if (seed.pr) {
      state.pr = {
        ...seed.pr,
        reviewedHead: state.fixtureIds[seed.pr.reviewedHead],
        approvedHead: state.fixtureIds[seed.pr.approvedHead] ?? null,
      };
    }
    for (const [branch, commit] of Object.entries(state.remote)) {
      await runGit(instance, ['update-ref', 'refs/heads/' + branch, commit], { bare: true });
    }
    if (!seed.cloned) return instance;

    await runGit(instance, ['clone', '--no-hardlinks', '--', origin, 'web-klub'], {
      cwd: workspace,
    });
    for (const [branch, commit] of Object.entries(state.refs)) {
      await runGit(instance, ['update-ref', 'refs/heads/' + branch, commit]);
    }
    for (const [branch, commit] of Object.entries(state.tracking)) {
      await runGit(instance, ['update-ref', 'refs/remotes/origin/' + branch, commit]);
    }
    for (const [branch, upstream] of Object.entries(seed.upstream)) {
      if (branch !== 'main')
        await runGit(instance, ['branch', '--set-upstream-to=origin/' + upstream, branch]);
    }
    await runGit(instance, ['symbolic-ref', 'HEAD', 'refs/heads/' + state.branch]);
    await runGit(instance, ['reset', '--hard', state.refs[state.branch]]);
    if (state.mergeParent) {
      try {
        await runGit(instance, ['merge', '--no-ff', '--no-commit', state.mergeParent]);
        throw new Error('Fixture konflik tidak menghasilkan konflik.');
      } catch (failure) {
        if (failure.code !== 1) throw failure;
      }
      await refreshGitState(instance);
    } else {
      for (const [path, content] of Object.entries(seed.working)) {
        if (content !== seed.index[path]) await writeWorkingFile(instance, path, content);
      }
    }
    return instance;
  } catch (failure) {
    await removeGitWorkspace(directory).catch(() => {});
    throw failure;
  }
}

function readRefs(output, prefix) {
  return Object.fromEntries(
    output
      .trim()
      .split(/\r?\n/)
      .filter((line) => line.startsWith(prefix))
      .map((line) => line.slice(prefix.length).split(' '))
      .filter(([name]) => name !== 'HEAD'),
  );
}

async function readOptional(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (failure) {
    if (failure.code !== 'ENOENT') throw failure;
  }
}

async function readCommit(instance, id, bare) {
  if (instance.state.commits[id]) return;
  const opts = { bare };
  const info = (
    await runGit(instance, ['show', '-s', '--format=%P%x00%s', id], opts)
  ).stdout.trimEnd();
  const [rawParents, message] = info.split('\0');
  const parents = rawParents.split(' ').filter(Boolean);
  const tree = Object.fromEntries(
    await Promise.all(
      instance.files.map(async (path) => [
        path,
        (await runGit(instance, ['show', id + ':' + path], opts)).stdout,
      ]),
    ),
  );
  for (const parent of parents) await readCommit(instance, parent, bare);
  instance.state.commits[id] = { id, message, parents, tree };
}

export async function refreshGitState(instance) {
  const { state, repo, files } = instance;
  const refsFormat = '--format=%(refname) %(objectname)';
  const remote = (
    await runGit(instance, ['for-each-ref', refsFormat, 'refs/heads/'], { bare: true })
  ).stdout;
  state.remote = readRefs(remote, 'refs/heads/');
  for (const id of new Set(Object.values(state.remote))) await readCommit(instance, id, true);

  if (!state.cloned) return;
  const [local, active, staged, working, merge] = await Promise.all([
    runGit(instance, ['for-each-ref', refsFormat, 'refs/heads/', 'refs/remotes/origin/']),
    runGit(instance, ['symbolic-ref', '--short', 'HEAD']),
    runGit(instance, ['ls-files', '--stage', '-z']),
    Promise.all(files.map(async (path) => [path, await readOptional(join(repo, path))])),
    readOptional(join(repo, '.git', 'MERGE_HEAD')),
  ]);
  state.refs = readRefs(local.stdout, 'refs/heads/');
  state.tracking = readRefs(local.stdout, 'refs/remotes/origin/');
  state.branch = active.stdout.trim();
  state.working = Object.fromEntries(working.filter(([, content]) => content !== undefined));
  state.mergeParent = merge?.trim() || null;
  for (const id of new Set([...Object.values(state.refs), ...Object.values(state.tracking)]))
    await readCommit(instance, id, false);
  const unresolved = new Set();
  const stagedFiles = new Set();
  for (const line of staged.stdout.split('\0').filter(Boolean)) {
    const [entry, path] = line.split('\t');
    (entry.endsWith(' 0') ? stagedFiles : unresolved).add(path);
  }
  const base = state.commits[state.refs[state.branch]].tree;
  state.index = Object.fromEntries(
    await Promise.all(
      files
        .filter((path) => stagedFiles.has(path) || unresolved.has(path))
        .map(async (path) => [
          path,
          unresolved.has(path) ? base[path] : (await runGit(instance, ['show', ':' + path])).stdout,
        ]),
    ),
  );
  state.mergeStaged = Boolean(state.mergeParent && !unresolved.size);
}

export async function mergeGitPullRequest(instance) {
  const { state } = instance;
  const pr = state.pr;
  const base = state.remote[pr.base];
  const head = state.remote[pr.head];
  const bare = (args) => runGit(instance, args, { bare: true });
  const { stdout } = await bare(['merge-tree', '--write-tree', base, head]);
  const tree = stdout.trim().split(/\r?\n/, 1)[0];
  if (!/^[a-f0-9]{40,64}$/.test(tree)) throw new Error('Git tidak mengembalikan tree hasil merge.');
  const commit = (
    await bare(['commit-tree', tree, '-p', base, '-p', head, '-m', 'Merge: ' + pr.title])
  ).stdout.trim();
  await bare(['update-ref', 'refs/heads/' + pr.base, commit, base]);
  pr.status = 'merged';
  await refreshGitState(instance);
}
