import React, { useRef } from 'react';
import { ArrowRight, GitBranch, MousePointerClick } from 'lucide-react';

export function TerminalBar({ title, branch }) {
  return (
    <div className="term-bar">
      <span className="term-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <strong>{title}</strong>
      {branch && (
        <span className="term-branch">
          <GitBranch size={13} /> {branch}
        </span>
      )}
    </div>
  );
}

const guides = {
  repo: [
    'Baca instruksi di panel kiri.',
    'Kerjakan di repo di bawah: pilih jawaban atau buka tab Code, Issues, dan Pull Requests.',
    'Kalau sudah sesuai instruksi, klik Periksa latihan.',
  ],
  terminal: [
    'Klik perintah yang disediakan (atau ketik sendiri) lalu tekan Enter.',
    'Lihat hasil di terminal dan grafik commit.',
    'Kalau target instruksi sudah beres, klik Periksa latihan.',
  ],
  real: [
    'Ketik perintah di PowerShell, atau klik perintah yang disediakan.',
    'Tekan Enter dan baca hasilnya.',
    'Kalau target instruksi sudah beres, klik Periksa latihan.',
  ],
};

export function LabGuide({ kind = 'terminal' }) {
  const steps = guides[kind];
  return (
    <ol className="lab-guide" aria-label="Cara memakai latihan">
      {steps.map((text, index) => (
        <li key={text}>
          <span>{index + 1}</span>
          {text}
        </li>
      ))}
    </ol>
  );
}

export function CommandChips({ commands, onPick, suggested }) {
  return (
    <div className="chip-bar">
      <span className="chip-label">
        <MousePointerClick size={14} /> Klik untuk mengisi perintah
      </span>
      <div>
        {commands.map((command) => (
          <button
            type="button"
            key={command}
            className={'chip' + (command === suggested ? ' suggested' : '')}
            onClick={() => onPick(command)}
          >
            <code>{command}</code>
            {command === suggested && <small>disarankan</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CommandInput({
  id,
  prompt,
  label,
  value,
  onChange,
  onRun,
  disabled,
  placeholder,
  maxLength,
  busy,
  inputRef,
}) {
  const history = useRef([]);
  const cursor = useRef(-1);
  const submit = (event) => {
    event.preventDefault();
    const input = value.trim();
    if (!input || disabled) return;
    if (history.current.at(-1) !== input) history.current.push(input);
    cursor.current = -1;
    onRun(input);
  };
  const browse = (event) => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key) || !history.current.length) return;
    event.preventDefault();
    cursor.current = Math.min(
      history.current.length - 1,
      Math.max(-1, cursor.current + (event.key === 'ArrowUp' ? 1 : -1)),
    );
    onChange(cursor.current < 0 ? '' : history.current.at(-1 - cursor.current));
  };
  return (
    <form className="terminal-input" onSubmit={submit}>
      <label htmlFor={id}>{prompt}</label>
      <input
        id={id}
        ref={inputRef}
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={maxLength}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={browse}
      />
      <button className="button primary small" type="submit" disabled={disabled || !value.trim()}>
        {busy ? 'Memproses…' : 'Jalankan'} <ArrowRight size={15} />
      </button>
    </form>
  );
}
