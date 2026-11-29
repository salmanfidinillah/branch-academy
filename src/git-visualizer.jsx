import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  FileCode,
  GitBranch,
  RotateCcw,
  TerminalSquare,
} from 'lucide-react';
import {
  createGitDemo,
  editGitFile,
  gitScenarios,
  goalReached,
  runGitCommand,
} from '../shared/git-visualizer.js';
import './git-visualizer.css';

function Graph({ state }) {
  const width = Math.max(480, state.commits.length * 115 + 120);
  const position = (c) => ({
    x: 85 + state.commits.findIndex((item) => item.id === c.id) * 115,
    y: c.lane === 'main' ? 105 : 205,
  });
  return (
    <div className="gv-graph-scroll">
      <svg
        viewBox={`0 0 ${width} 300`}
        role="img"
        aria-label={`Riwayat ${state.commits.length} commit. HEAD pada ${state.active}.`}
      >
        <defs>
          <pattern id="gv-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#d8e2e8" />
          </pattern>
        </defs>
        <rect width={width} height="300" fill="url(#gv-dots)" />
        <text x="20" y="28" className="gv-svg-label">
          RIWAYAT COMMIT LOKAL
        </text>
        {!state.commits.length && (
          <>
            <circle cx="85" cy="130" r="23" fill="white" stroke="#a7b9c8" strokeDasharray="4 4" />
            <text x="126" y="126" className="gv-svg-title">
              Commit pertama akan muncul di sini.
            </text>
            <text x="126" y="149" className="gv-svg-label">
              Pilih perubahan, lalu simpan dengan git commit.
            </text>
          </>
        )}
        {state.commits.map((c) => {
          const p = position(c);
          const parent = state.commits.find((item) => item.id === c.parent);
          const from = parent && position(parent);
          return (
            <g key={c.id} className="gv-svg-commit">
              {from && (
                <path
                  d={`M ${from.x + 23} ${from.y} C ${from.x + 65} ${from.y}, ${p.x - 65} ${p.y}, ${p.x - 23} ${p.y}`}
                  fill="none"
                  stroke={c.lane === 'main' ? '#286ba6' : '#16834d'}
                  strokeWidth="3"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r="23"
                fill={c.lane === 'main' ? '#e8f3ff' : '#e3fcee'}
                stroke={c.lane === 'main' ? '#286ba6' : '#16834d'}
                strokeWidth="2"
              />
              <text x={p.x} y={p.y + 5} textAnchor="middle" className="gv-svg-id">
                {c.id}
              </text>
              <text x={p.x} y={p.y + 43} textAnchor="middle" className="gv-svg-label">
                {c.message.length > 18 ? c.message.slice(0, 17) + '…' : c.message}
              </text>
              {Object.entries(state.branches)
                .filter(([, id]) => id === c.id)
                .map(([branch], i) => (
                  <g key={branch}>
                    <rect
                      x={p.x - 43}
                      y={p.y - 54 - i * 25}
                      width="86"
                      height="21"
                      rx="5"
                      fill={state.active === branch ? '#05192d' : '#dce8f2'}
                    />
                    <text
                      x={p.x}
                      y={p.y - 40 - i * 25}
                      textAnchor="middle"
                      fill={state.active === branch ? 'white' : '#05192d'}
                      fontSize="10"
                    >
                      {branch}
                      {state.active === branch ? ' ← HEAD' : ''}
                    </text>
                  </g>
                ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function GitVisualizer() {
  const [selected, setSelected] = useState('commit');
  const [state, setState] = useState(() => createGitDemo('commit'));
  const [cursor, setCursor] = useState(0);
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState([]);
  const [past, setPast] = useState([]);
  const [notice, setNotice] = useState(
    'Ketik perintah pertamamu. Perubahannya langsung terlihat di kanan.',
  );
  const [file, setFile] = useState(state.working);
  const [view, setView] = useState('files');
  const input = useRef(null);
  const terminalLog = useRef(null);
  useEffect(() => {
    if (terminalLog.current) terminalLog.current.scrollTop = terminalLog.current.scrollHeight;
  }, [logs]);
  const scenario = gitScenarios.find((s) => s.id === selected);
  const step = scenario.steps[cursor];
  const committed = state.commits.find((c) => c.id === state.branches[state.active]);
  const modified = state.working !== committed?.content;
  const choose = (id) => {
    const initial = createGitDemo(id);
    setSelected(id);
    setState(initial);
    setFile(initial.working);
    setCursor(0);
    setLogs([]);
    setPast([]);
    setCommand('');
    setNotice('Repo contoh siap. Ikuti satu petunjuk di atas terminal.');
    setView('files');
  };
  const accept = (result, typed) => {
    const reached = goalReached(step, result);
    if (result.ok && result.action !== 'help') {
      setPast((items) => [...items.slice(-29), { state, cursor, notice }]);
      setState(result.state);
      setFile(result.state.working);
    }
    setLogs((items) => [
      ...items.slice(-29),
      { command: typed, output: result.output, error: !result.ok },
    ]);
    if (reached) {
      setCursor((n) => n + 1);
      setNotice(step.explanation);
      if (['commit', 'branch', 'switch', 'merge', 'push'].includes(result.action)) setView('graph');
      if (['edit', 'stage'].includes(result.action)) setView('files');
    } else
      setNotice(
        result.ok
          ? 'Perintah selesai. Tujuan latihan belum berubah; lanjutkan petunjuk di atas terminal.'
          : result.output,
      );
  };
  const submit = (event) => {
    event.preventDefault();
    if (!command.trim()) return;
    accept(runGitCommand(state, command), command.trim());
    setCommand('');
    input.current?.focus();
  };
  const saveFile = () => {
    try {
      const next = editGitFile(state, file);
      if (file === state.working) {
        setNotice('Ubah teks di editor sebelum menyimpan.');
        return;
      }
      accept(
        {
          state: next,
          ok: true,
          action: 'edit',
          output: 'index.html disimpan di direktori kerja.',
        },
        'Simpan index.html (editor)',
      );
    } catch (error) {
      setNotice(error.message);
    }
  };
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setState(previous.state);
    setFile(previous.state.working);
    setCursor(previous.cursor);
    setNotice('Kembali satu tindakan. ' + previous.notice);
    setPast((items) => items.slice(0, -1));
    setLogs((items) => [
      ...items.slice(-29),
      {
        command: '↶ Mundur satu tindakan',
        output: 'Kondisi repository sebelumnya dipulihkan.',
        error: false,
      },
    ]);
  };
  return (
    <main id="main" className="content-page gv-page">
      <header className="gv-header">
        <div>
          <span className="gv-kicker">RUANG EKSPERIMEN</span>
          <h1>Ketik. Lihat. Pahami Git.</h1>
          <p>Satu perintah, satu perubahan yang bisa kamu lihat.</p>
        </div>
        <span className="gv-mode">
          <span /> Simulasi · Repo asli tetap aman
        </span>
      </header>
      <div className="gv-topbar">
        <label className="gv-select">
          Latihan
          <select
            value={selected}
            onChange={(e) => choose(e.target.value)}
            aria-label="Pilih latihan Git"
          >
            {gitScenarios.map((s, i) => (
              <option key={s.id} value={s.id}>
                0{i + 1} / {s.title}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
        <div
          className="gv-progress"
          aria-label={`${cursor} dari ${scenario.steps.length} langkah selesai`}
        >
          {scenario.steps.map((s, i) => (
            <span key={s.title} className={i < cursor ? 'done' : i === cursor ? 'current' : ''} />
          ))}
          <small>
            {cursor}/{scenario.steps.length}
          </small>
        </div>
        <button type="button" className="gv-reset" onClick={() => choose(selected)}>
          <RotateCcw size={15} /> Ulangi
        </button>
      </div>
      <div className="gv-workbench">
        <section className="gv-command-side" aria-label="Petunjuk dan terminal">
          <div className="gv-task">
            <span className="gv-kicker">
              {step ? `LANGKAH ${cursor + 1} · ${scenario.steps.length}` : 'LATIHAN SELESAI'}
            </span>
            <h2>{step?.title ?? 'Kamu baru saja melakukannya.'}</h2>
            <p>
              {step?.hint ??
                'Commit, branch, dan remote kini lebih dari sekadar istilah. Coba latihan berikutnya atau bereksperimen dengan perintah dasar.'}
            </p>
            {step?.command && (
              <div className="gv-example">
                <span>KETIK DI TERMINAL</span>
                <code>{step.command}</code>
              </div>
            )}
            {!step && (
              <button
                className="button primary"
                type="button"
                onClick={() =>
                  choose(
                    gitScenarios[
                      (gitScenarios.findIndex((s) => s.id === selected) + 1) % gitScenarios.length
                    ].id,
                  )
                }
              >
                Latihan berikutnya <ArrowRight size={16} />
              </button>
            )}
          </div>
          <div className="gv-terminal">
            <div className="gv-terminal-bar">
              <TerminalSquare size={16} />
              <strong>Terminal</strong>
              <span>~/website · {state.active}</span>
            </div>
            <div ref={terminalLog} className="gv-log" aria-label="Riwayat terminal" tabIndex="0">
              {!logs.length && (
                <p className="gv-welcome">
                  Branch Academy / Git playground
                  <br />
                  Ketik perintah sesuai petunjuk.
                  <br />
                  Butuh daftar perintah? Ketik <b>help</b>.
                </p>
              )}
              {logs.map((entry, i) => (
                <div key={i} className={entry.error ? 'gv-entry error' : 'gv-entry'}>
                  <code>
                    <span>$ </span>
                    {entry.command}
                  </code>
                  <pre>{entry.output}</pre>
                </div>
              ))}
            </div>
            <form className="gv-input-line" onSubmit={submit}>
              <span aria-hidden="true">$</span>
              <input
                ref={input}
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                aria-label="Ketik perintah Git"
                placeholder="Ketik perintah Git…"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck="false"
                maxLength="250"
              />
              <button type="submit" aria-label="Kirim perintah" disabled={!command.trim()}>
                Enter <ArrowRight size={15} />
              </button>
            </form>
            <div className="gv-terminal-foot">
              Ketik sendiri, lalu tekan Enter. <span>Bukan terminal sistem.</span>
            </div>
          </div>
          <div className="gv-feedback" role="status" aria-live="polite" aria-atomic="true">
            <span className="gv-feedback-dot" />
            <div>
              <strong>Yang berubah</strong>
              <p>{notice}</p>
            </div>
          </div>
        </section>
        <section className="gv-visual-side" aria-label="Hasil visual repository">
          <div className="gv-visual-toolbar">
            <div>
              <GitBranch size={17} />
              <strong>website</strong>
              <span>HEAD → {state.active}</span>
            </div>
            <div className="gv-view-tabs" role="group" aria-label="Tampilan repository">
              <button
                type="button"
                aria-pressed={view === 'files'}
                onClick={() => setView('files')}
              >
                Alur file
              </button>
              <button
                type="button"
                aria-pressed={view === 'graph'}
                onClick={() => setView('graph')}
              >
                Peta commit
              </button>
            </div>
          </div>
          {view === 'files' ? (
            <div className="gv-file-board">
              <div className="gv-board-intro">
                <span className="gv-kicker">ALUR PENYIMPANAN</span>
                <h2>Perubahanmu ada di mana?</h2>
                <p>
                  {state.staged !== null
                    ? 'Salinan sudah dipilih. Commit akan menyimpan versi yang ada di staging.'
                    : modified
                      ? 'File sudah berubah. Pilih salinannya dengan git add sebelum membuat commit.'
                      : 'Versi kerja sama dengan commit terakhir. Edit file untuk mencoba perubahan baru.'}
                </p>
              </div>
              <div className="gv-stations">
                <section
                  className={'gv-station ' + (modified ? 'is-working' : '')}
                  aria-label="Direktori kerja"
                >
                  <div className="gv-station-number">1</div>
                  <div className="gv-station-main">
                    <div className="gv-station-title">
                      <h3>Direktori kerja</h3>
                      <span className={modified ? 'gv-state-pill amber' : 'gv-state-pill'}>
                        {modified ? 'Ada perubahan' : 'Sama dengan commit'}
                      </span>
                    </div>
                    <p>File yang sedang kamu kerjakan.</p>
                    <div className="gv-file-window">
                      <div>
                        <FileCode size={15} />
                        <strong>index.html</strong>
                        <span>Versi kerja</span>
                      </div>
                      <code>{state.working}</code>
                    </div>
                  </div>
                </section>
                <div className="gv-transfer">
                  <span />
                  <ArrowRight size={14} />
                  <code>git add index.html</code>
                  <small>Pilih salinan perubahan</small>
                </div>
                <section
                  className={'gv-station ' + (state.staged !== null ? 'is-staged' : '')}
                  aria-label="Staging"
                >
                  <div className="gv-station-number">2</div>
                  <div className="gv-station-main">
                    <div className="gv-station-title">
                      <h3>Staging</h3>
                      <span
                        className={state.staged !== null ? 'gv-state-pill green' : 'gv-state-pill'}
                      >
                        {state.staged !== null ? 'Siap di-commit' : 'Kosong'}
                      </span>
                    </div>
                    <p>Salinan yang akan masuk ke commit berikutnya.</p>
                    {state.staged !== null ? (
                      <div className="gv-file-window">
                        <div>
                          <Check size={15} />
                          <strong>index.html</strong>
                          <span>Salinan dipilih</span>
                        </div>
                        <code>{state.staged}</code>
                      </div>
                    ) : (
                      <div className="gv-station-empty">
                        <FileCode size={20} />
                        <span>
                          Belum ada perubahan dipilih.
                          <small>Ketik git add index.html di terminal.</small>
                        </span>
                      </div>
                    )}
                  </div>
                </section>
                <div className="gv-transfer">
                  <span />
                  <ArrowRight size={14} />
                  <code>git commit -m "pesan"</code>
                  <small>Simpan sebagai riwayat</small>
                </div>
                <section
                  className={'gv-station ' + (committed ? 'is-committed' : '')}
                  aria-label="Commit tersimpan"
                >
                  <div className="gv-station-number">3</div>
                  <div className="gv-station-main">
                    <div className="gv-station-title">
                      <h3>Commit tersimpan</h3>
                      <span className={committed ? 'gv-state-pill blue' : 'gv-state-pill'}>
                        {committed ? `${committed.id} · ${state.active}` : 'Belum ada commit'}
                      </span>
                    </div>
                    <p>Versi yang sudah tercatat di repository lokal.</p>
                    {committed ? (
                      <div className="gv-file-window">
                        <div>
                          <GitBranch size={15} />
                          <strong>{committed.message}</strong>
                          <span>{committed.id}</span>
                        </div>
                        <code>{committed.content}</code>
                      </div>
                    ) : (
                      <div className="gv-station-empty">
                        <GitBranch size={20} />
                        <span>
                          Riwayatmu mulai dari sini.
                          <small>Commit pertama muncul setelah git commit.</small>
                        </span>
                      </div>
                    )}
                  </div>
                </section>
              </div>
              <div className="gv-board-note">
                <Check size={15} />
                <p>
                  <strong>File aslinya tetap ada.</strong> Staging memilih salinan; commit menyimpan
                  versi tersebut sebagai riwayat.
                </p>
              </div>
            </div>
          ) : (
            <Graph state={state} />
          )}
          <div className="gv-result-caption">
            {view === 'files'
              ? 'Commit tersimpan di perangkat ini. Gunakan git push untuk mengirimkannya ke GitHub.'
              : 'Garis menunjukkan asal commit. Label main dan fitur bergerak mengikuti riwayat; HEAD menandai posisi kerja.'}
          </div>
          <div className="gv-editor">
            <div>
              <FileCode size={15} />
              <label htmlFor="gv-file-editor">index.html</label>
              <span>Editor file contoh</span>
            </div>
            <textarea
              id="gv-file-editor"
              aria-label="Isi file index.html"
              value={file}
              onChange={(e) => setFile(e.target.value)}
              maxLength="2000"
              spellCheck="false"
            />
            <button type="button" onClick={saveFile} disabled={file === state.working}>
              Simpan file
            </button>
            <small>Simpan di sini mengubah direktori kerja, belum membuat commit.</small>
          </div>
          <div className="gv-remote-strip">
            <span className="gv-remote-icon">
              <GitBranch size={19} />
            </span>
            <div>
              <strong>GitHub / origin</strong>
              <p>{state.remote ? `main remote → ${state.remote}` : 'Belum ada commit dikirim'}</p>
            </div>
            <code>
              {state.remote === state.branches.main && state.remote
                ? 'Sama dengan main lokal'
                : 'Menunggu git push'}
            </code>
          </div>
        </section>
      </div>
      <footer className="gv-bottom">
        <p>
          <span /> Latihan terpisah dari materi. Tidak menambah XP atau mengubah repo asli.
        </p>
        <button type="button" onClick={undo} disabled={!past.length}>
          <ArrowLeft size={15} /> Mundur satu tindakan
        </button>
      </footer>
    </main>
  );
}
