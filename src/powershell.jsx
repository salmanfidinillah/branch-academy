import React, { useEffect, useRef, useState } from 'react';
import { FolderGit2, RotateCcw, TerminalSquare } from 'lucide-react';
import { powerChecks } from '../shared/powershell.js';
import { CommandChips, CommandInput, TerminalBar } from './terminal-ui.jsx';

export function PowerShellTerminal({
  lessonId,
  request,
  onEdit,
  onStatus,
  renderDetails,
  renderRepo,
}) {
  const [version, setVersion] = useState('');
  const [state, setState] = useState(null);
  const [panel, setPanel] = useState('terminal');
  const [command, setCommand] = useState('');
  const [lines, setLines] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const outputRef = useRef(null);
  const inputRef = useRef(null);
  const file = state?.file ?? 'README.md';
  const suggested = powerChecks[lessonId]?.command;
  const ready = Boolean(state);
  const workBranch = lessonId === 'MC04' ? 'fix/issue-template' : 'fix/readme';
  const supported =
    state && !state.cloned
      ? ['Get-Location', 'Get-ChildItem', 'git clone ' + state.cloneUrl]
      : [
          'Get-Location',
          'Get-ChildItem',
          'Get-Content ' + file,
          'git status',
          'git branch -a',
          'git diff -- ' + file,
          'git add ' + file,
          'git diff --cached',
          'git commit -m "Perbaiki README"',
          'git log --oneline',
          'git switch -c ' + workBranch,
          'git push -u origin ' + workBranch,
          'git pull --ff-only',
          ...(state?.mergeParent ? ['git commit'] : []),
        ];
  const recommended =
    suggested ?? (state && !state.cloned ? 'git clone ' + state.cloneUrl : 'git status');
  const pick = (text) => {
    setCommand(text);
    inputRef.current?.focus();
  };

  useEffect(() => {
    let active = true;
    request('/powershell/start', { lessonId })
      .then((result) => {
        if (active) {
          setVersion(result.version);
          setState(result.state);
        }
      })
      .catch((failure) => {
        if (active) setError(failure.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  useEffect(() => {
    onStatus({ ready, busy });
  }, [ready, busy, onStatus]);
  useEffect(() => {
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [lines, panel]);

  async function startOver() {
    setBusy(true);
    setError('');
    onEdit();
    try {
      const result = await request('/powershell/start', { lessonId, reset: true });
      setVersion(result.version);
      setState(result.state);
      setLines([]);
      setCommand('');
      setRevision((value) => value + 1);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function apply(action) {
    if (busy) return;
    setBusy(true);
    setError('');
    onEdit();
    try {
      const result = await request('/powershell/action', { lessonId, action });
      setState(result.state);
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function run(input) {
    if (!input || busy) return;
    const prompt = state.cloned ? 'web-klub' : 'workspace';
    setCommand('');
    setBusy(true);
    setError('');
    onEdit();
    try {
      const result = await request('/powershell/command', { lessonId, command: input });
      setState(result.state);
      setLines((previous) => [
        ...previous.slice(-39),
        { command: input, prompt, output: result.output, exitCode: result.exitCode },
      ]);
    } catch (failure) {
      setLines((previous) => [
        ...previous.slice(-39),
        { command: input, prompt, output: failure.message, exitCode: 1 },
      ]);
    } finally {
      setBusy(false);
    }
  }

  const hasPanel = state && state.mode !== 'terminal';
  return (
    <div className="powershell-workspace">
      {hasPanel && (
        <div className="repo-tabs powershell-tabs" aria-label="Tampilan workspace">
          <button
            type="button"
            aria-pressed={panel === 'terminal'}
            className={panel === 'terminal' ? 'active' : ''}
            onClick={() => setPanel('terminal')}
          >
            <TerminalSquare size={16} /> PowerShell
          </button>
          <button
            type="button"
            aria-pressed={panel === 'repo'}
            className={panel === 'repo' ? 'active' : ''}
            onClick={() => setPanel('repo')}
          >
            <FolderGit2 size={16} /> Panel repo
          </button>
        </div>
      )}
      <fieldset className="workshop-controls" disabled={busy} aria-label="Kontrol PowerShell">
        <div className="terminal-body powershell-body" hidden={panel !== 'terminal'}>
          {state && !state.cloned && (
            <div className="clone-box">
              <FolderGit2 size={16} />
              <span>
                Workspace masih kosong. Alamat remote latihan: <code>{state.cloneUrl}</code>
              </span>
            </div>
          )}
          <div className="terminal">
            <TerminalBar
              title={(version || 'PowerShell') + ' · ' + (state?.cloned ? 'web-klub' : 'workspace')}
              branch={state?.cloned ? state.branch : null}
            />
            <div
              className="terminal-output"
              ref={outputRef}
              aria-label="Keluaran PowerShell"
              aria-live="polite"
              tabIndex={0}
            >
              {lines.length === 0 && (
                <p className="muted">
                  {version
                    ? state?.cloned
                      ? 'Repo siap. Ketik perintah untuk mulai.'
                      : 'Workspace kosong. Clone repo latihan untuk mulai.'
                    : busy
                      ? 'Menyiapkan repo latihan…'
                      : 'Workspace belum siap.'}
                </p>
              )}
              {lines.map((line, index) => (
                <div key={index}>
                  <div className="term-command">
                    <span>PS {line.prompt}&gt;</span> {line.command}
                  </div>
                  <pre className={line.exitCode !== 0 ? 'term-error' : ''}>{line.output}</pre>
                </div>
              ))}
            </div>
            <CommandInput
              id="powershell-command"
              prompt="PS>"
              label="Perintah PowerShell"
              placeholder={recommended}
              maxLength={180}
              disabled={!version}
              busy={busy}
              value={command}
              inputRef={inputRef}
              onChange={setCommand}
              onRun={run}
            />
          </div>
          {state && (
            <CommandChips
              commands={
                suggested && !supported.includes(suggested) ? [suggested, ...supported] : supported
              }
              suggested={recommended}
              onPick={pick}
            />
          )}
          {state?.cloned && state.mode !== 'repo' && renderDetails(state, apply, revision)}
        </div>
        {hasPanel && <div hidden={panel !== 'repo'}>{renderRepo(state, apply, revision)}</div>}
      </fieldset>
      {error && (
        <p className="feedback failure" role="alert">
          {error}
        </p>
      )}
      <div className="powershell-tools">
        <button
          type="button"
          className="button secondary small"
          disabled={busy}
          onClick={startOver}
        >
          <RotateCcw size={15} /> Reset repo
        </button>
      </div>
    </div>
  );
}
