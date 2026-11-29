import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CircleDot, Rocket, TerminalSquare } from 'lucide-react';
import { Brand } from './landing.jsx';

const experiences = [
  ['baru', 'Aku baru mulai', 'Belum pernah memakai Git. Petunjuk latihan ditampilkan lengkap.'],
  [
    'dasar',
    'Aku sudah pernah commit',
    'Paham dasar add dan commit, tapi belum terbiasa dengan branch.',
  ],
  [
    'kolaborasi',
    'Aku sudah pernah membuka PR',
    'Sudah pernah kerja bareng di GitHub. Petunjuk disembunyikan dulu.',
  ],
];

const howItWorks = [
  [BookOpen, 'Baca konsep', 'Penjelasan singkat dengan contoh. Sekitar 3 sampai 5 menit.'],
  [CircleDot, 'Jawab 2 soal', 'Cek pemahamanmu. Kamu dapat pembahasan di setiap jawaban.'],
  [
    TerminalSquare,
    'Praktik di terminal',
    'Ketik atau klik perintah Git. Hasilnya langsung terlihat di grafik commit.',
  ],
];

export function Onboarding({ account, change }) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState(account?.profile?.nickname ?? '');
  const [experience, setExperience] = useState(account?.profile?.experience || 'baru');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const finish = async () => {
    setBusy(true);
    setError('');
    try {
      await change('/account/profile', { nickname: nickname.trim(), experience });
      location.href = '/dashboard';
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };
  return (
    <main id="main" className="onboarding-page">
      <div className="onboarding-card neo-card">
        <div className="onboarding-top">
          <Brand />
          <span className="pill">Langkah {step + 1} dari 3</span>
        </div>
        <progress value={step + 1} max={3} aria-label="Kemajuan pengenalan" />
        {step === 0 && (
          <form
            className="onboarding-step"
            onSubmit={(event) => {
              event.preventDefault();
              setStep(1);
            }}
          >
            <h1>Halo! Siapa nama panggilanmu?</h1>
            <p>
              Nama ini tampil di dashboard. Kamu bisa menggantinya kapan saja di halaman Profil.
            </p>
            <label className="field">
              Nama panggilan
              <input
                autoFocus
                name="nickname"
                maxLength="60"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                placeholder="Misalnya, Rani"
                autoComplete="nickname"
              />
            </label>
            <div className="button-row">
              <button className="button primary">
                Lanjut <ArrowRight size={17} />
              </button>
            </div>
          </form>
        )}
        {step === 1 && (
          <div className="onboarding-step">
            <h1>Seberapa kenal kamu dengan Git?</h1>
            <p>
              Jawabanmu hanya mengatur seberapa lengkap petunjuk di latihan. Semua orang mulai dari
              materi yang sama.
            </p>
            <fieldset className="choice-cards">
              <legend className="sr-only">Pengalaman Git</legend>
              {experiences.map(([value, title, text]) => (
                <label
                  key={value}
                  className={'choice-card' + (experience === value ? ' selected' : '')}
                >
                  <input
                    type="radio"
                    name="experience"
                    value={value}
                    checked={experience === value}
                    onChange={() => setExperience(value)}
                  />
                  <span>
                    <strong>{title}</strong>
                    <small>{text}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="button-row">
              <button className="button secondary" onClick={() => setStep(0)}>
                <ArrowLeft size={17} /> Kembali
              </button>
              <button className="button primary" onClick={() => setStep(2)}>
                Lanjut <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="onboarding-step">
            <h1>Begini cara belajarnya{nickname.trim() ? ', ' + nickname.trim() : ''}</h1>
            <p>
              Setiap materi punya tiga tahap yang sama. Kamu tidak perlu memasang apa pun, semuanya
              berjalan di browser.
            </p>
            <ol className="how-steps">
              {howItWorks.map(([Icon, title, text], index) => (
                <li key={title}>
                  <span className="how-icon">
                    <Icon size={20} />
                  </span>
                  <span>
                    <strong>
                      {index + 1}. {title}
                    </strong>
                    <small>{text}</small>
                  </span>
                </li>
              ))}
            </ol>
            <p className="onboarding-note">
              Lulus satu materi memberi 25 XP. Lima bab, lima badge, lalu satu misi akhir di GitHub
              untuk sertifikat.
            </p>
            {error && (
              <p className="feedback failure" role="alert">
                {error}
              </p>
            )}
            <div className="button-row">
              <button className="button secondary" disabled={busy} onClick={() => setStep(1)}>
                <ArrowLeft size={17} /> Kembali
              </button>
              <button className="button primary large" disabled={busy} onClick={finish}>
                <Rocket size={19} /> {busy ? 'Menyimpan…' : 'Mulai belajar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
