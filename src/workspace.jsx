import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Clock3,
  Code2,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Lightbulb,
  ListOrdered,
  LockKeyhole,
  RotateCcw,
  TerminalSquare,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { chapterActivities, learningSequence } from '../shared/catalog.js';
import { practice } from '../shared/practice.js';
import { powerChecks } from '../shared/powershell.js';
import { commitLayout } from '../shared/graph.js';
import {
  currentHead,
  diffLines,
  initialState,
  prApproved,
  replay,
  statusOf,
} from '../shared/simulator.js';
import { PowerShellTerminal } from './powershell.jsx';
import { CommandChips, CommandInput, LabGuide, TerminalBar } from './terminal-ui.jsx';
import { draftKey, readDraft } from './drafts.js';
import { writeStored } from './storage.js';

const Markdown = ({ children, inline }) => (
  <ReactMarkdown
    disallowedElements={inline ? ['p'] : undefined}
    unwrapDisallowed
    components={{ a: ({ node, ...props }) => <a {...props} target="_blank" rel="noreferrer" /> }}
  >
    {children}
  </ReactMarkdown>
);
const act = (kind, values = {}) => ({ kind, ...values });
const shortHash = (value) => (/^[a-f0-9]{40,64}$/.test(value ?? '') ? value.slice(0, 7) : value);

function Choice({ label, name, values, state, dispatch }) {
  return (
    <fieldset className="lab-choice">
      <legend>{label}</legend>
      <div>
        {values.map((value) => (
          <label key={value} className={state.selections[name] === value ? 'selected' : ''}>
            <input
              type="radio"
              name={name}
              checked={state.selections[name] === value}
              onChange={() => dispatch(act('select', { key: name, value }))}
            />
            {shortHash(value)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Graph({ state }) {
  const head = currentHead(state);
  const commits = Object.values(state.commits);
  const { depth, rowAt } = commitLayout(state.commits);
  const x = (id) => 44 + (depth.get(id) ?? 0) * 99;
  const y = (id) => 37 + (rowAt.get(id) ?? 0) * 48;
  const width = Math.max(410, Math.max(...commits.map((commit) => x(commit.id))) + 65);
  const height = Math.max(80, ...commits.map((commit) => y(commit.id) + 43));
  return (
    <div className="graph-card">
      <div className="panel-label">
        <GitBranch size={15} /> GRAFIK COMMIT{' '}
        <span>{state.cloned ? state.branch : 'workspace kosong'}</span>
      </div>
      {state.cloned ? (
        <>
          <div className="graph-scroll">
            <svg
              viewBox={'0 0 ' + width + ' ' + height}
              style={{ minWidth: width }}
              role="img"
              aria-label={'Branch aktif ' + state.branch + ' di commit ' + head}
            >
              {commits.flatMap((commit) =>
                commit.parents.map((parent) => (
                  <path
                    key={commit.id + parent}
                    d={
                      'M' +
                      x(parent) +
                      ' ' +
                      y(parent) +
                      ' C' +
                      (x(parent) + 40) +
                      ' ' +
                      y(parent) +
                      ' ' +
                      (x(commit.id) - 40) +
                      ' ' +
                      y(commit.id) +
                      ' ' +
                      x(commit.id) +
                      ' ' +
                      y(commit.id)
                    }
                    fill="none"
                    stroke="#8a98a8"
                    strokeWidth="2"
                  />
                )),
              )}
              {commits.map((commit) => (
                <g key={commit.id}>
                  <title>{commit.message}</title>
                  <circle
                    cx={x(commit.id)}
                    cy={y(commit.id)}
                    r="6"
                    fill={head === commit.id ? '#03ef62' : '#ffffff'}
                    stroke="#05192d"
                    strokeWidth="2.5"
                  />
                  <text x={x(commit.id)} y={y(commit.id) + 22} textAnchor="middle" fill="#05192d">
                    {shortHash(commit.id)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <div className="refs">
            <div>
              <span>Lokal</span>
              {Object.entries(state.refs).map(([branch, id]) => (
                <code key={branch} title={id}>
                  {branch} · {shortHash(id)}
                </code>
              ))}
            </div>
            <div>
              <span>Remote</span>
              {Object.entries(state.remote).map(([branch, id]) => (
                <code key={branch} title={id}>
                  {branch} · {shortHash(id)}
                </code>
              ))}
            </div>
          </div>
        </>
      ) : (
        <p>Commit lokal akan muncul setelah clone.</p>
      )}
    </div>
  );
}

const issues = {
  '#3': [
    'Perjelas instruksi README',
    'Pengunjung butuh perintah menjalankan proyek setelah memasang dependensi.',
  ],
  '#12': [
    'Lengkapi petunjuk menjalankan proyek',
    'Tambahkan cara memasang dependensi dan menjalankan proyek pada README. Logo proyek tidak perlu diubah.',
  ],
  '#21': [
    'Tambahkan langkah reproduksi ke template bug',
    'Di template bug, tambahkan bagian “## Langkah reproduksi” supaya pelapor bisa menunjukkan cara melihat bug.',
  ],
};

function Repo({ lesson, state, dispatch }) {
  const id = lesson.id;
  const [tab, setTab] = useState('code');
  const [detail, setDetail] = useState('');
  const [branch, setBranch] = useState('main');
  const [reply, setReply] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [prHead, setPrHead] = useState(id === 'MC04' ? 'fix/issue-template' : 'fix/readme');
  const [prBase, setPrBase] = useState('main');
  const issue = id === 'MC04' ? '#21' : ['M12', 'M13', 'M14', 'M15'].includes(id) ? '#12' : '#3';
  const open = (target) => {
    setDetail(target);
    dispatch(act('open', { target, branch }));
  };
  const branchHead = state.remote[branch];
  const tree = state.commits[branchHead]?.tree ?? {};
  const pr = state.pr;
  const canCreate = ['M13', 'MC04'].includes(id);
  const showStaticPr = ['M03', 'MC01'].includes(id);
  const select = (props) => <Choice {...props} {...{ state, dispatch }} />;

  if (id === 'M01')
    return (
      <div className="repo-body match-body">
        <div className="repo-label">
          <FolderGit2 size={17} /> web-klub <span>REPO LATIHAN</span>
        </div>
        <p>Pasangkan setiap aktivitas dengan alat yang tepat.</p>
        {select({
          label: 'Menyimpan riwayat versi di laptop',
          name: 'version',
          values: ['Git', 'GitHub'],
        })}
        {select({
          label: 'Mendiskusikan usulan perubahan bersama tim',
          name: 'discussion',
          values: ['Git', 'GitHub'],
        })}
      </div>
    );

  if (id === 'M08' || id === 'M10')
    return (
      <div className="repo-body">
        <Graph state={state} />
        {id === 'M08' ? (
          <>
            {select({
              label: 'Commit yang ditunjuk main',
              name: 'main',
              values: Object.keys(state.commits),
            })}
            {select({
              label: 'Commit yang ditunjuk fix/readme',
              name: 'work',
              values: Object.keys(state.commits),
            })}
          </>
        ) : (
          <>
            {select({
              label:
                'Apakah commit ' +
                shortHash(state.fixtureIds?.b18a2d4 ?? 'b18a2d4') +
                ' tersedia secara lokal?',
              name: 'local',
              values: ['Ya', 'Tidak'],
            })}
            {select({
              label: 'Apakah fix/readme tersedia di server?',
              name: 'remote',
              values: ['Ya', 'Tidak'],
            })}
          </>
        )}
      </div>
    );

  const tabs = [
    ['code', Code2, 'Code'],
    ['issues', CircleDot, 'Issues'],
    ['pr', GitPullRequest, 'Pull Requests'],
  ];
  return (
    <div className="repo-body">
      <div className="repo-label">
        <FolderGit2 size={17} /> web-klub <span>REPO LATIHAN</span>
      </div>
      <div className="repo-tabs" aria-label="Bagian repository">
        {tabs.map(([key, Icon, label]) => (
          <button
            key={key}
            className={tab === key ? 'active' : ''}
            aria-pressed={tab === key}
            onClick={() => {
              setTab(key);
              setDetail('');
            }}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>
      {tab === 'code' && (
        <>
          <label className="field inline">
            <GitBranch size={16} /> Branch remote{' '}
            <select
              value={branch}
              onChange={(event) => {
                setBranch(event.target.value);
                setDetail('');
              }}
            >
              {Object.keys(state.remote).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <div className="repo-items">
            {Object.keys(tree).map((path) => (
              <button
                key={path}
                className={detail === path ? 'selected' : ''}
                onClick={() => open(path)}
              >
                <Code2 size={16} /> <span>{path}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
          {Object.hasOwn(tree, detail) && (
            <div className="file-view">
              <div>
                {detail} · {shortHash(branchHead)}
              </div>
              <pre>{tree[detail]}</pre>
            </div>
          )}
          {detail === 'README.md' &&
            ['M02', 'MC01'].includes(id) &&
            select({
              label: 'Perintah menjalankan proyek',
              name: 'run',
              values: ['npm run start', 'npm run dev', 'git push'],
            })}
        </>
      )}
      {tab === 'issues' && (
        <>
          <div className="repo-items">
            <button onClick={() => open(issue)}>
              <CircleDot size={16} />
              <span>
                {issue} · {issues[issue][0]}
              </span>
              <ChevronRight size={15} />
            </button>
          </div>
          {detail === issue && (
            <div className="file-view">
              <div>{issues[issue][0]}</div>
              <p>{issues[issue][1]}</p>
            </div>
          )}
          {detail === '#12' && id === 'M12' && (
            <fieldset className="lab-choice">
              <legend>Tandai pekerjaan yang diminta</legend>
              {[
                ['install', 'Tambahkan langkah memasang dependensi'],
                ['start', 'Tambahkan perintah menjalankan proyek'],
                ['logo', 'Ubah logo proyek'],
              ].map(([key, text]) => (
                <label className="task-check" key={key}>
                  <input
                    type="checkbox"
                    checked={state.selections[key] === 'Ya'}
                    onChange={(event) =>
                      dispatch(act('select', { key, value: event.target.checked ? 'Ya' : 'Tidak' }))
                    }
                  />
                  {text}
                </label>
              ))}
            </fieldset>
          )}
        </>
      )}
      {tab === 'pr' && (
        <>
          {showStaticPr && (
            <>
              <div className="repo-items">
                <button onClick={() => open('#7')}>
                  <GitPullRequest size={16} />
                  <span>#7 · Perbaiki instruksi README</span>
                  <ChevronRight size={15} />
                </button>
              </div>
              {detail === '#7' && (
                <div className="file-view">
                  <div>fix/readme → main</div>
                  <p>Usulan perbaikan README untuk issue #3.</p>
                </div>
              )}
            </>
          )}
          {!pr && canCreate && (
            <form
              className="pr-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (prHead !== prBase)
                  dispatch(act('openPr', { head: prHead, base: prBase, title, description }));
              }}
            >
              <div className="field-pair">
                <label className="field">
                  Base (tujuan)
                  <select value={prBase} onChange={(event) => setPrBase(event.target.value)}>
                    {Object.keys(state.remote).map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Head (sumber)
                  <select
                    value={state.remote[prHead] ? prHead : ''}
                    onChange={(event) => setPrHead(event.target.value)}
                  >
                    {!state.remote[prHead] && <option value="">Push branch dulu</option>}
                    {Object.keys(state.remote).map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="field">
                Judul PR
                <input
                  maxLength="120"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                Deskripsi dan nomor issue
                <textarea
                  maxLength="600"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  required
                />
              </label>
              <button
                type="submit"
                className="button primary small"
                disabled={!state.remote[prHead] || prHead === prBase || !title.trim()}
              >
                <GitPullRequest size={16} /> Buat pull request
              </button>
            </form>
          )}
          {pr && (
            <div className="pr-view">
              <div className="pr-head">
                <div>
                  <strong>{pr.title}</strong>
                  <small>
                    {pr.head} → {pr.base}
                  </small>
                </div>
                <span className={pr.status === 'merged' ? 'tag merged' : 'tag'}>
                  {pr.status === 'merged' ? 'Merged' : prApproved(state) ? 'Disetujui' : 'Open'}
                </span>
              </div>
              {pr.description && <p>{pr.description}</p>}
              <div className="button-row">
                <button
                  type="button"
                  className="button secondary small"
                  onClick={() => open('diff')}
                >
                  Lihat diff
                </button>
                <button
                  type="button"
                  className="button secondary small"
                  onClick={() => open('review')}
                >
                  Buka review
                </button>
              </div>
              {detail === 'diff' && (
                <div className="file-view">
                  <div>
                    Diff {pr.base} → {pr.head} · {state.file}
                  </div>
                  <pre>
                    {diffLines(
                      state.commits[state.remote[pr.base]]?.tree[state.file],
                      state.commits[state.remote[pr.head]]?.tree[state.file],
                    ) || 'Tidak ada perubahan file.'}
                  </pre>
                </div>
              )}
              {detail === 'review' && (
                <div className="file-view">
                  <div>Catatan reviewer latihan</div>
                  <p>
                    {id === 'MC04'
                      ? 'Tambahkan contoh langkah bernomor yang menyebut tombol Daftar di bagian Langkah reproduksi.'
                      : id === 'M14'
                        ? 'Tambahkan npm install sebelum npm run dev, lalu kirim perubahan ke branch PR.'
                        : 'PR siap ditinjau sesuai kebutuhan latihan.'}
                  </p>
                  {pr.reply && (
                    <p className="reply-sent">
                      <Check size={14} /> Balasan: {pr.reply}
                    </p>
                  )}
                  {['M14', 'MC04'].includes(id) && pr.status === 'open' && (
                    <form
                      className="reply-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (reply.trim()) {
                          dispatch(act('reply', { value: reply }));
                          setReply('');
                        }
                      }}
                    >
                      <label className="field">
                        Balasan
                        <textarea
                          maxLength="600"
                          value={reply}
                          onChange={(event) => setReply(event.target.value)}
                          required
                        />
                      </label>
                      <button className="button secondary small" type="submit">
                        Kirim balasan
                      </button>
                    </form>
                  )}
                </div>
              )}
              {['M15', 'MC04'].includes(id) && pr.status === 'open' && (
                <button
                  className="button primary small"
                  disabled={!prApproved(state)}
                  onClick={() => dispatch(act('merge'))}
                >
                  <GitPullRequest size={16} /> Merge pull request
                </button>
              )}
            </div>
          )}
          {!pr && !canCreate && !showStaticPr && (
            <p className="muted">Belum ada pull request untuk skenario ini.</p>
          )}
        </>
      )}
    </div>
  );
}

function GitDetails({ lesson, state, dispatch }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const edit = () => {
    setDraft(state.working[state.file] ?? '');
    setEditing(true);
  };
  const canPick =
    ['M07', 'MC02'].includes(lesson.id) && state.seen.some((item) => item.startsWith('log:'));
  const dirty = statusOf(state);
  return (
    <>
      {state.cloned && (
        <div className="file-changes">
          <div>
            <span>Working tree</span>
            <strong>{dirty.unstaged.join(', ') || 'Bersih'}</strong>
          </div>
          <div>
            <span>Staging area</span>
            <strong>{dirty.staged.join(', ') || 'Kosong'}</strong>
          </div>
          <button className="button secondary small" onClick={edit}>
            <Code2 size={15} /> Edit {state.file}
          </button>
        </div>
      )}
      {editing && (
        <form
          className="editor"
          onSubmit={async (event) => {
            event.preventDefault();
            if ((await dispatch(act('edit', { path: state.file, value: draft }))) !== false)
              setEditing(false);
          }}
        >
          <label className="field">
            Isi file {state.file}
            <textarea
              rows="8"
              value={draft}
              maxLength="4096"
              onChange={(event) => setDraft(event.target.value)}
              spellCheck={false}
            />
          </label>
          <div className="button-row">
            <button className="button primary small">Simpan file</button>
            <button
              type="button"
              className="button secondary small"
              onClick={() => setEditing(false)}
            >
              Batal
            </button>
          </div>
        </form>
      )}
      {canPick && (
        <Choice
          label="Pilih commit dari riwayat"
          name="commit"
          values={[
            ...new Set(
              state.seen.filter((item) => item.startsWith('log:')).map((item) => item.slice(4)),
            ),
          ]}
          {...{ state, dispatch }}
        />
      )}
      <Graph state={state} />
    </>
  );
}

function Terminal({ lesson, state, dispatch }) {
  const [command, setCommand] = useState('');
  const output = useRef(null);
  const input = useRef(null);
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [state.output.length]);
  const workBranch = lesson.id === 'MC04' ? 'fix/issue-template' : 'fix/readme';
  const dirty = statusOf(state);
  const commands = !state.cloned
    ? ['git clone ' + state.cloneUrl]
    : [
        'git status',
        'git diff',
        'git add ' + state.file,
        'git diff --cached',
        'git commit -m "Perbaiki README"',
        'git log --oneline',
        'git switch -c ' + workBranch,
        'git push -u origin ' + workBranch,
        'git pull --ff-only',
        ...(state.mergeParent ? ['git commit'] : []),
      ];
  const checkedStatus = state.seen.some((item) => item.startsWith('status:'));
  const suggested = !state.cloned
    ? commands[0]
    : !checkedStatus
      ? 'git status'
      : state.mergeParent
        ? 'git commit'
        : dirty.staged.length
          ? 'git commit -m "Perbaiki README"'
          : dirty.unstaged.length
            ? 'git add ' + state.file
            : 'git status';
  const pick = (text) => {
    setCommand(text);
    input.current?.focus();
  };
  return (
    <div className="terminal-body">
      {!state.cloned && (
        <div className="clone-box">
          <FolderGit2 size={16} />
          <span>
            Repo latihan masih kosong. Alamat remote: <code>{state.cloneUrl}</code>
          </span>
        </div>
      )}
      <div className="terminal">
        <TerminalBar
          title={'Terminal latihan · ' + (state.cloned ? 'web-klub' : 'folder kosong')}
          branch={state.cloned ? state.branch : null}
        />
        <div className="terminal-output" ref={output} aria-label="Keluaran terminal" tabIndex={0}>
          {state.output.length === 0 && (
            <div className="muted">
              Belum ada perintah.{' '}
              {state.cloned
                ? 'Mulai dengan git status untuk melihat keadaan repo.'
                : 'Mulai dengan git clone untuk mengambil repo latihan.'}
            </div>
          )}
          {state.output.map((line, index) => (
            <div key={index}>
              {line.command && (
                <div className="term-command">
                  <span>$</span> {line.command}
                </div>
              )}
              <pre className={line.error ? 'term-error' : ''}>{line.message}</pre>
            </div>
          ))}
        </div>
        <CommandInput
          id="command"
          prompt="$"
          label="Perintah Git"
          placeholder={suggested}
          maxLength={256}
          value={command}
          inputRef={input}
          onChange={setCommand}
          onRun={(text) => {
            dispatch(act('terminal', { command: text }));
            setCommand('');
          }}
        />
      </div>
      <CommandChips commands={commands} suggested={suggested} onPick={pick} />
      <GitDetails {...{ lesson, state, dispatch }} />
    </div>
  );
}

function LessonReader({ body, context }) {
  const [introduction, ...parts] = body.split(/\r?\n(?=## )/);
  const chapters = parts.map((part, index) => {
    const end = part.indexOf('\n');
    return {
      id: 'bagian-' + (index + 1),
      title: part.slice(3, end).trim(),
      text: part.slice(end + 1).trim(),
    };
  });
  return (
    <div className="reading-layout">
      <article className="reading-article" aria-label="Bacaan materi">
        <div className="reading-label">
          <BookOpen size={17} /> BACA MATERI
        </div>
        <div className="lesson-prose">
          <p className="lesson-lede">
            <Markdown inline>{introduction}</Markdown>
          </p>
          {chapters.map(({ id, title, text }) => (
            <section key={id} id={id}>
              <h2>{title}</h2>
              <Markdown>{text}</Markdown>
            </section>
          ))}
        </div>
        <a className="button primary" href="#cek-pemahaman">
          Lanjut ke soal <ArrowRight size={17} />
        </a>
      </article>
      <nav className="reading-toc" aria-label="Daftar isi materi">
        <h2>Di materi ini</h2>
        <ol>
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <a href={'#' + chapter.id}>{chapter.title}</a>
            </li>
          ))}
        </ol>
        <p>{context}</p>
      </nav>
    </div>
  );
}

const stages = [
  ['materi', 'Konsep', BookOpen],
  ['cek-pemahaman', 'Cek konsep', CircleDot],
  ['praktik', 'Praktik', TerminalSquare],
];
const cleanTitle = (title) => title.replaceAll('\x60', '');
const stageFromHash = () =>
  ['#cek-pemahaman', '#praktik'].includes(location.hash) ? location.hash.slice(1) : 'materi';

function WorkshopHeader({ catalog, lesson, progress, signed }) {
  const closeOutline = (event) => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  };
  return (
    <header className="workshop-bar">
      <div className="workshop-bar-inner">
        <a className="workshop-brand" href={signed ? '/dashboard' : '/'}>
          <span>
            <GitBranch size={19} />
          </span>
          <strong>Branch Academy</strong>
        </a>
        <span className="workshop-path">Git &amp; GitHub dari Nol</span>
        <div className="workshop-bar-end">
          <span className="workshop-xp">
            <Zap size={16} /> {progress.xp} XP
          </span>
          <details className="workshop-outline" onKeyDown={closeOutline}>
            <summary>
              <ListOrdered size={18} /> Silabus <ChevronDown size={15} />
            </summary>
            <nav aria-label="Silabus jalur belajar" className="outline-popover">
              {catalog.courses.map((course) => {
                const items = chapterActivities(catalog, course.id);
                const done = items.filter((item) => progress.completed.includes(item.id)).length;
                return (
                  <section key={course.id}>
                    <h2>
                      <span>
                        Bab {Number(course.id.slice(1))} · {course.title}
                      </span>
                      <small>
                        {done}/{items.length}
                      </small>
                    </h2>
                    <ol>
                      {items.map((item) => (
                        <li key={item.id}>
                          <a
                            href={'/lab/' + item.id}
                            aria-current={lesson.id === item.id ? 'page' : undefined}
                          >
                            {progress.completed.includes(item.id) ? (
                              <Check size={15} />
                            ) : item.questions ? (
                              <CircleDot size={14} />
                            ) : (
                              <Trophy size={14} />
                            )}
                            <span>{cleanTitle(item.title)}</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </section>
                );
              })}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

export function Workspace({
  lesson,
  catalog,
  progress,
  signed,
  beginSignIn,
  submit,
  experience,
  request,
  powershell,
  storageScope,
}) {
  const isMission = !lesson.questions;
  const course = catalog.courses.find((item) => item.id === lesson.course);
  const activities = chapterActivities(catalog, course.id);
  const chapterIndex = activities.findIndex((item) => item.id === lesson.id);
  const sequence = learningSequence(catalog);
  const next = sequence[sequence.findIndex((item) => item.id === lesson.id) + 1];
  const missing = isMission
    ? activities.filter((item) => item.questions && !progress.completed.includes(item.id))
    : [];
  const brief = practice[lesson.id];
  const [stage, setStage] = useState(() => (isMission ? 'praktik' : stageFromHash()));
  const [visitedPractice, setVisitedPractice] = useState(() => stage === 'praktik');
  const [draft] = useState(() => readDraft(storageScope, lesson));
  const [answers, setAnswers] = useState(draft?.answers ?? []);
  const [actions, setActions] = useState(draft?.actions ?? []);
  const [quizReview, setQuizReview] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState('');
  const [revision, setRevision] = useState(0);
  const hasPowerShell = Boolean(powershell);
  const [mode, setMode] = useState(hasPowerShell ? (draft?.mode ?? 'powershell') : 'simulation');
  const [draftStored, setDraftStored] = useState(true);
  const [powerStatus, setPowerStatus] = useState({ ready: false, busy: false });
  const real = hasPowerShell && mode === 'powershell';
  const state = useMemo(
    () => (actions.length ? replay(lesson.id, actions) : initialState(lesson.id)),
    [lesson.id, actions],
  );
  const locked = (!signed && lesson.id !== 'M01') || missing.length > 0;
  const completed = progress.completed.includes(lesson.id);
  const title = cleanTitle(lesson.title);
  const readingTime = !isMission && Math.max(3, Math.ceil(lesson.body.split(/\s+/).length / 120));
  const quizPassed = quizReview.length > 0 && quizReview.every((question) => question.correct);
  const finished = result?.phase === 'complete' && result.passed;
  const chapterDone = activities.filter((item) => progress.completed.includes(item.id)).length;

  useEffect(() => {
    const key = draftKey(storageScope, lesson.id);
    const value = finished
      ? null
      : JSON.stringify({ version: catalog.labVersion, answers, actions, mode });
    setDraftStored(writeStored(key, value));
  }, [storageScope, lesson.id, catalog.labVersion, answers, actions, mode, finished]);

  useEffect(() => {
    if (isMission) return;
    const change = () => {
      const selected = stageFromHash();
      setStage(selected);
      if (selected === 'praktik') setVisitedPractice(true);
      if (stages.some(([id]) => location.hash === '#' + id))
        window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, [isMission]);

  const clearLab = () => {
    setResult(null);
    setError(null);
  };
  const dispatch = (action) => {
    if (actions.length >= 80) {
      setError({
        stage: 'praktik',
        message: 'Batas 80 aksi tercapai. Periksa latihan atau reset lab.',
      });
      return false;
    }
    setActions((previous) => [...previous, action]);
    clearLab();
  };
  const reset = () => {
    setActions([]);
    clearLab();
    setRevision((value) => value + 1);
  };

  const changeAnswer = (index, optionIndex) => {
    setAnswers((previous) => {
      const changed = [...previous];
      changed[index] = optionIndex;
      return changed;
    });
    setQuizReview([]);
    setError(null);
    setResult((previous) =>
      previous?.lab ? { ...previous, phase: 'lab', passed: previous.lab.passed, award: 0 } : null,
    );
  };

  const check = async (where) => {
    if (busy) return;
    const answered =
      isMission || lesson.questions.every((_, index) => Number.isInteger(answers[index]));
    if (where === 'cek-pemahaman' && !answered) {
      setError({ stage: where, message: 'Pilih jawaban untuk kedua soal dulu.' });
      return;
    }
    const phase =
      where === 'cek-pemahaman'
        ? result?.lab?.passed
          ? 'complete'
          : 'quiz'
        : answered
          ? 'complete'
          : 'lab';
    if (real && phase !== 'quiz' && (!powerStatus.ready || powerStatus.busy)) return;
    const payload = { version: catalog.labVersion };
    if (phase !== 'lab') payload.answers = answers;
    if (phase !== 'quiz') {
      payload.actions = real ? [] : actions;
      if (real) payload.mode = 'powershell';
    }
    setError(null);
    setBusy(where);
    try {
      const outcome = await submit(lesson.id, payload, phase);
      if (outcome.questions.length) setQuizReview(outcome.questions);
      if (outcome.lab) setResult({ ...outcome, phase });
    } catch (failure) {
      setError({ stage: where, message: failure.message });
    } finally {
      setBusy('');
    }
  };

  const requiredBeforeNext =
    next && !next.questions
      ? activities.find(
          (item) =>
            item.questions && item.id !== lesson.id && !progress.completed.includes(item.id),
        )
      : null;
  const onward = requiredBeforeNext ?? next;
  const nextAction = !signed ? (
    <button className="button primary small" onClick={beginSignIn}>
      Masuk untuk simpan progres <ArrowRight size={16} />
    </button>
  ) : (
    <a className="button primary small" href={onward ? '/lab/' + onward.id : '/misi-akhir'}>
      {!onward
        ? 'Buka misi akhir'
        : !onward.questions
          ? 'Ke misi kelas'
          : onward.course !== course.id
            ? 'Ke bab berikutnya'
            : 'Materi berikutnya'}{' '}
      <ArrowRight size={16} />
    </a>
  );
  const outcome = result?.lab;
  const labFeedback =
    outcome?.passed && outcome.feedback === 'Target lab tercapai.' && brief
      ? brief.takeaway
      : outcome?.feedback;
  const renderError = (where) =>
    error?.stage === where && (
      <p className="workshop-feedback failure" role="alert">
        {error.message}
      </p>
    );

  return (
    <>
      <WorkshopHeader {...{ catalog, lesson, progress, signed }} />
      <main id="main" className="workshop-page lesson-page">
        <div className="workshop-trail">
          <a href={signed ? '/belajar' : '/#kurikulum'}>
            <ArrowLeft size={16} /> Bab {Number(course.id.slice(1))}
            <span> · {course.title}</span>
          </a>
          <span>
            Aktivitas {chapterIndex + 1} dari {activities.length} · {chapterDone} selesai
          </span>
        </div>
        <header className="workshop-title">
          <div>
            <h1>{title}</h1>
            {!isMission && (
              <p>
                <Clock3 size={15} /> {readingTime} menit baca <span>·</span> 2 soal <span>·</span> 1
                latihan
              </p>
            )}
          </div>
          <span className={'xp-tag' + (completed ? ' done' : '')}>
            {completed ? (
              <>
                <Check size={17} /> Selesai
              </>
            ) : (
              <>+{isMission ? 50 : 25} XP</>
            )}
          </span>
        </header>
        {!draftStored && (
          <p className="workshop-feedback" role="status">
            Browser tidak bisa menyimpan draft. Selesaikan latihan sebelum menutup halaman; hasil
            yang lulus tetap tersimpan di server.
          </p>
        )}
        {locked ? (
          <div className="neo-card mission-banner tone-yellow">
            <span className="icon-tile">
              <LockKeyhole size={22} />
            </span>
            <div>
              <h2>{!signed ? 'Masuk untuk melanjutkan' : 'Misi kelas masih terkunci'}</h2>
              <p>
                {!signed
                  ? 'Setelah masuk, hasil latihan tersimpan di akunmu.'
                  : 'Tuntaskan seluruh materi kelas untuk membuka misi.'}
              </p>
            </div>
            {!signed ? (
              <button className="button primary" onClick={beginSignIn}>
                Masuk <ArrowRight size={16} />
              </button>
            ) : (
              <a className="button primary" href={'/lab/' + missing[0].id}>
                Buka materi berikutnya <ArrowRight size={16} />
              </a>
            )}
          </div>
        ) : (
          <>
            {!isMission && (
              <>
                <nav className="workshop-stages" aria-label="Tahap belajar">
                  {stages.map(([id, label, Icon], index) => (
                    <a href={'#' + id} key={id} aria-current={stage === id ? 'step' : undefined}>
                      <span className="workshop-step-number">{index + 1}</span>
                      <Icon size={17} />
                      <span>{label}</span>
                      {((id === 'cek-pemahaman' && quizPassed) ||
                        (id === 'praktik' && (outcome?.passed || completed))) && (
                        <Check size={16} className="step-done" aria-label="Lulus" />
                      )}
                    </a>
                  ))}
                </nav>
                <section
                  className="workshop-step"
                  id="materi"
                  hidden={stage !== 'materi'}
                  aria-label="Konsep"
                >
                  <LessonReader body={lesson.body} context={brief.takeaway} />
                </section>
                <section
                  className="workshop-step quiz-workshop"
                  id="cek-pemahaman"
                  hidden={stage !== 'cek-pemahaman'}
                  aria-labelledby="quiz-title"
                >
                  <div className="workshop-section-head">
                    <CircleDot size={21} />
                    <div>
                      <h2 id="quiz-title">Cek konsep</h2>
                      <p>Pilih satu jawaban untuk tiap soal, lalu periksa pembahasannya.</p>
                    </div>
                  </div>
                  <div className="quiz-grid">
                    {lesson.questions.map((question, index) => (
                      <fieldset
                        key={question.prompt}
                        className="quiz-question"
                        disabled={Boolean(busy)}
                      >
                        <legend>
                          <span>{String(index + 1).padStart(2, '0')}</span>
                          <span>
                            <Markdown inline>{question.prompt}</Markdown>
                          </span>
                        </legend>
                        {question.options.map((option, optionIndex) => (
                          <label
                            className={answers[index] === optionIndex ? 'selected' : ''}
                            key={option}
                          >
                            <input
                              type="radio"
                              name={'question' + index}
                              checked={answers[index] === optionIndex}
                              onChange={() => changeAnswer(index, optionIndex)}
                            />
                            <span>{'ABC'[optionIndex]}</span>
                            <span className="option-text">
                              <Markdown inline>{option}</Markdown>
                            </span>
                          </label>
                        ))}
                        {quizReview[index] && (
                          <div
                            className={
                              quizReview[index].correct ? 'quiz-note correct' : 'quiz-note'
                            }
                            role="status"
                          >
                            {quizReview[index].correct ? <Check size={16} /> : <X size={16} />}
                            <Markdown>{quizReview[index].explanation}</Markdown>
                          </div>
                        )}
                      </fieldset>
                    ))}
                  </div>
                  {renderError('cek-pemahaman')}
                  <div className="workshop-actions">
                    {finished ? (
                      <>
                        <p className="workshop-feedback success" role="status">
                          Materi selesai{result.award ? ' · +' + result.award + ' XP' : ''}.
                        </p>
                        {nextAction}
                      </>
                    ) : (
                      <>
                        <button
                          className="button primary"
                          disabled={Boolean(busy)}
                          onClick={() => check('cek-pemahaman')}
                        >
                          {busy === 'cek-pemahaman' ? 'Memeriksa…' : 'Periksa jawaban'}
                        </button>
                        {quizPassed ? (
                          <a className="button secondary" href="#praktik">
                            Lanjut ke praktik <ArrowRight size={17} />
                          </a>
                        ) : (
                          <a className="workshop-link" href="#materi">
                            Baca konsep lagi
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </section>
              </>
            )}
            {visitedPractice && (
              <section
                className="workshop-step"
                id="praktik"
                hidden={stage !== 'praktik'}
                aria-labelledby="practice-title"
              >
                <div className="practice-layout workshop-practice">
                  <aside className="work-card goal-card">
                    <div className="panel-label">
                      <Trophy size={17} /> {isMission ? 'MISI KELAS' : 'LATIHAN'}
                    </div>
                    <div className="lesson-text practice-brief">
                      <h2 id="practice-title">{brief?.title ?? title}</h2>
                      {brief ? (
                        <>
                          <p>{brief.context}</p>
                          <h3>Instruksi</h3>
                          <ol>
                            {brief.instructions.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ol>
                        </>
                      ) : (
                        <Markdown>{lesson.goal}</Markdown>
                      )}
                      {real && powerChecks[lesson.id] && (
                        <div className="power-brief">
                          <strong>Langkah PowerShell</strong>
                          <p>{powerChecks[lesson.id].detail}</p>
                          <code>{powerChecks[lesson.id].command}</code>
                        </div>
                      )}
                      <details open={experience === 'baru' || undefined}>
                        <summary>
                          <Lightbulb size={17} /> Lihat petunjuk
                        </summary>
                        <Markdown>{lesson.hint}</Markdown>
                      </details>
                    </div>
                  </aside>
                  <section className="work-card lab-panel" aria-label="Workspace interaktif">
                    <div className="panel-label">
                      <TerminalSquare size={17} /> RUANG LATIHAN{' '}
                      <span>
                        {real
                          ? 'POWERSHELL ASLI (LOKAL)'
                          : state.mode === 'repo'
                            ? 'REPO GITHUB LATIHAN'
                            : 'TERMINAL LATIHAN'}
                      </span>
                      {!real && (
                        <button
                          className="icon-button"
                          aria-label="Ulangi latihan dari awal"
                          title="Ulangi dari awal"
                          disabled={Boolean(busy)}
                          onClick={reset}
                        >
                          <RotateCcw size={17} />
                        </button>
                      )}
                    </div>
                    <LabGuide kind={real ? 'real' : state.mode === 'repo' ? 'repo' : 'terminal'} />
                    {hasPowerShell && (
                      <div className="lab-engine" role="group" aria-label="Mode terminal">
                        <button
                          type="button"
                          className="button small"
                          aria-pressed={real}
                          disabled={Boolean(busy)}
                          onClick={() => {
                            if (!real) {
                              setPowerStatus({ ready: false, busy: false });
                              setMode('powershell');
                              clearLab();
                            }
                          }}
                        >
                          PowerShell asli
                        </button>
                        <button
                          type="button"
                          className="button small"
                          aria-pressed={!real}
                          disabled={Boolean(busy) || (real && powerStatus.busy)}
                          onClick={() => {
                            if (real) {
                              setMode('simulation');
                              clearLab();
                            }
                          }}
                        >
                          Terminal latihan
                        </button>
                      </div>
                    )}
                    <fieldset
                      className="workshop-controls"
                      disabled={Boolean(busy)}
                      key={revision}
                      aria-label="Kontrol repo"
                    >
                      {real ? (
                        <PowerShellTerminal
                          lessonId={lesson.id}
                          {...{ request }}
                          onEdit={clearLab}
                          onStatus={setPowerStatus}
                          renderDetails={(state, dispatch, revision) => (
                            <GitDetails key={revision} {...{ lesson, state, dispatch }} />
                          )}
                          renderRepo={(state, dispatch, revision) => (
                            <Repo key={revision} {...{ lesson, state, dispatch }} />
                          )}
                        />
                      ) : (
                        <>
                          {state.mode !== 'terminal' && <Repo {...{ lesson, state, dispatch }} />}
                          {state.mode !== 'repo' && <Terminal {...{ lesson, state, dispatch }} />}
                        </>
                      )}
                    </fieldset>
                    <div className="workshop-submit">
                      <button
                        className="button primary"
                        disabled={
                          Boolean(busy) || (real && (!powerStatus.ready || powerStatus.busy))
                        }
                        onClick={() => check('praktik')}
                      >
                        {busy === 'praktik' ? 'Memeriksa…' : 'Periksa latihan'}{' '}
                        <ArrowRight size={17} />
                      </button>
                      {renderError('praktik')}
                      {outcome && (
                        <div
                          className={
                            'workshop-feedback ' + (outcome.passed ? 'success' : 'failure')
                          }
                          role="status"
                        >
                          <strong>
                            {finished
                              ? isMission
                                ? 'Misi selesai'
                                : 'Materi selesai'
                              : outcome.passed
                                ? 'Latihan benar'
                                : 'Coba lagi'}
                            {result.award ? ' · +' + result.award + ' XP' : ''}
                          </strong>
                          <p>{labFeedback}</p>
                          {finished
                            ? nextAction
                            : outcome.passed && (
                                <a className="workshop-link" href="#cek-pemahaman">
                                  Tuntaskan cek konsep <ArrowRight size={16} />
                                </a>
                              )}
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
