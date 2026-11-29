import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileDown,
  GitPullRequest,
  LockKeyhole,
  Search,
  UserRound,
} from 'lucide-react';
import { PageHeading } from './learning.jsx';
import { CertificateSheet } from './awards.jsx';
import { Avatar } from './shell.jsx';

const formatDay = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });
const statuses = {
  assigned: 'Siap dikerjakan',
  submitted: 'Menunggu review',
  revision: 'Perlu revisi',
  approved: 'Disetujui',
};
const checks = [
  ['repository', 'Repo dan issue sesuai tugas'],
  ['author', 'Penulis PR sesuai username siswa'],
  ['merged', 'Pull request sudah di-merge'],
  ['base', 'Branch tujuan sesuai'],
  ['criteria', 'Perubahan memenuhi seluruh kriteria'],
];
const Alert = ({ error, success }) =>
  error ? (
    <p className="feedback failure" role="alert">
      {error}
    </p>
  ) : success ? (
    <p className="feedback success" role="status">
      <Check size={18} /> {success}
    </p>
  ) : null;

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  async function run(action, message) {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await action();
      setSuccess(message ?? '');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, success, run };
}

const formData = (form) => Object.fromEntries(new FormData(form));
const External = ({ href, children }) => (
  <a className="button secondary small" href={href} target="_blank" rel="noreferrer">
    {children} <ExternalLink size={15} />
  </a>
);

export function ProfilePage({ account, change, sendReset }) {
  const { busy, error, success, run } = useSubmit();
  const save = (input) => run(() => change('/account/profile', input), 'Profil tersimpan.');
  return (
    <main id="main" className="content-page">
      <PageHeading
        icon={UserRound}
        label="Akun"
        title="Profil & akun"
        text="Atur nama panggilan, bio, dan keamanan akunmu."
        tone="mint"
      />
      <section className="neo-card panel form-panel">
        <div className="welcome">
          <Avatar account={account} size="large" />
          <div>
            <h2>{account?.profile?.nickname || 'Pelajar Branch'}</h2>
            {account?.email && <p className="muted">{account.email}</p>}
          </div>
        </div>
        <form
          className="stacked-form"
          onSubmit={(event) => {
            event.preventDefault();
            save(formData(event.currentTarget));
          }}
        >
          <label className="field">
            Nama panggilan
            <input
              name="nickname"
              maxLength="60"
              defaultValue={account?.profile?.nickname}
              placeholder="Misalnya, Rani"
            />
          </label>
          <label className="field">
            Bio
            <textarea
              name="bio"
              rows="4"
              maxLength="300"
              defaultValue={account?.profile?.bio ?? ''}
              placeholder="Ceritakan singkat tentang dirimu dan hal yang ingin kamu pelajari."
            />
            <small className="muted">Maksimal 300 karakter.</small>
          </label>
          <div className="button-row">
            <button className="button primary" disabled={busy}>
              Simpan perubahan <ArrowRight size={16} />
            </button>
          </div>
        </form>
        {sendReset && account?.email && (
          <div className="settings-reset">
            <h3>Keamanan akun</h3>
            <p>Kirim tautan reset ke email akunmu.</p>
            <button
              className="button secondary"
              disabled={busy}
              onClick={() =>
                run(() => sendReset(account.email), 'Periksa kotak masuk untuk tautan reset.')
              }
            >
              Kirim tautan reset
            </button>
          </div>
        )}
        <Alert {...{ error, success }} />
      </section>
    </main>
  );
}

export function FinalPage({ account, change, progress, refresh }) {
  const { busy, error, success, run } = useSubmit();
  const task = account?.finalTask;
  const attemptId = useRef(crypto.randomUUID());
  const attemptPayload = useRef('');
  const submit = (event) => {
    event.preventDefault();
    const input = formData(event.currentTarget);
    const fingerprint = JSON.stringify(input);
    if (attemptPayload.current && attemptPayload.current !== fingerprint)
      attemptId.current = crypto.randomUUID();
    attemptPayload.current = fingerprint;
    run(async () => {
      await change('/account/final-submissions', { ...input, attemptId: attemptId.current });
      attemptId.current = crypto.randomUUID();
      attemptPayload.current = '';
    }, 'PR masuk antrean reviewer.');
  };
  return (
    <main id="main" className="content-page">
      <PageHeading
        icon={GitPullRequest}
        label="Misi Akhir"
        title="Selesaikan satu issue di GitHub"
        text="Terapkan alur issue → branch → commit → pull request di repo latihan yang ditetapkan reviewer."
        tone="peach"
      />
      {account?.eligible && (
        <div className="button-row">
          <button
            className="button secondary small"
            disabled={busy}
            onClick={() => run(refresh, 'Status terbaru dimuat.')}
          >
            {busy ? 'Memuat…' : 'Perbarui status reviewer'}
          </button>
        </div>
      )}
      {!account?.eligible ? (
        <div className="neo-card panel tone-yellow">
          <h2>
            <LockKeyhole size={20} /> Misi masih terkunci
          </h2>
          <p>
            Kamu sudah punya {progress.badges.length} dari 5 badge. Lulus di semua misi kelas untuk
            membuka tugas akhir.
          </p>
          <a className="button primary" href="/badge">
            Lihat badge <ArrowRight size={17} />
          </a>
        </div>
      ) : !task ? (
        <div className="neo-card panel">
          <h2>Tunggu penetapan issue</h2>
          <p>
            Berikan kode siswa ini ke reviewer agar reviewer bisa menetapkan repo, issue, dan
            kriteria tugas.
          </p>
          <div className="student-code">
            <code>{account.reviewCode}</code>
            <button
              className="button secondary small"
              onClick={() =>
                run(() => navigator.clipboard.writeText(account.reviewCode), 'Kode disalin.')
              }
            >
              Salin kode
            </button>
          </div>
          <Alert {...{ error, success }} />
        </div>
      ) : (
        <>
          <div className="neo-card panel">
            <div className="panel-heading">
              <h2>{task.title}</h2>
              <span
                className={
                  'pill tone-' +
                  (task.status === 'approved'
                    ? 'mint'
                    : task.status === 'revision'
                      ? 'peach'
                      : 'blue')
                }
              >
                {statuses[task.status]}
              </span>
            </div>
            <p>
              Repo <code>{task.repository}</code> · Branch tujuan <code>{task.base}</code>
            </p>
            <p className="preserve-lines">{task.criteria}</p>
            <External href={task.issue}>Buka issue di GitHub</External>
          </div>
          {['assigned', 'revision'].includes(task.status) && (
            <section className="neo-card panel form-panel">
              <h2>Kirim bukti pull request</h2>
              <p>Periksa bahwa PR sudah di-merge dan perubahan terlihat pada branch tujuan.</p>
              <form className="stacked-form" onSubmit={submit}>
                <label className="field">
                  Tautan pull request
                  <input
                    required
                    type="url"
                    name="url"
                    maxLength="240"
                    placeholder="https://github.com/pemilik/repo/pull/12"
                  />
                </label>
                <label className="field">
                  Username GitHub
                  <input required name="username" maxLength="39" autoComplete="username" />
                </label>
                <button className="button primary" disabled={busy}>
                  Kirim ke reviewer <ArrowRight size={17} />
                </button>
              </form>
            </section>
          )}
          <Alert {...{ error, success }} />
          {task.status === 'approved' && (
            <section className="neo-card panel tone-mint">
              <h2>
                <CheckCircle2 size={22} /> PR disetujui · 100 XP
              </h2>
              <a className="button primary" href="/sertifikat">
                Buka sertifikat <ArrowRight size={17} />
              </a>
            </section>
          )}
          {task.submissions.length > 0 && (
            <section className="neo-card panel">
              <h2>Riwayat pengajuan</h2>
              <ul className="submission-list">
                {[...task.submissions].reverse().map((item) => (
                  <li key={item.id}>
                    <div className="panel-heading">
                      <strong>{statuses[item.status]}</strong>
                      <small>{formatDay.format(new Date(item.submittedAt))}</small>
                    </div>
                    <External href={item.url}>Pull request</External>
                    {item.notes && <p className="preserve-lines">{item.notes}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export function CertificatePage({ account, change, download, refresh }) {
  const { busy, error, success, run } = useSubmit();
  const cert = account?.certificate;
  return (
    <main id="main" className="content-page">
      <PageHeading
        icon={Award}
        label="Pencapaian"
        title="Sertifikat Penyelesaian"
        text="Sertifikat Branch Academy mencatat jalur yang kamu tuntaskan dan bisa diverifikasi lewat kode atau QR."
        tone="lavender"
      />
      {cert ? (
        <section>
          <CertificateSheet certificate={cert} />
          <div className="certificate-actions">
            <button className="button primary" disabled={busy} onClick={() => run(download)}>
              <FileDown size={19} /> Unduh PDF
            </button>
            <a className="button secondary" href={'/verifikasi/' + cert.code}>
              Buka verifikasi <ExternalLink size={16} />
            </a>
          </div>
        </section>
      ) : account?.finalTask?.status === 'approved' ? (
        <section className="neo-card panel form-panel">
          <h2>Konfirmasi nama sertifikat</h2>
          <p>Nama ini akan dicetak pada PDF dan ditampilkan di halaman verifikasi publik.</p>
          <form
            className="stacked-form"
            onSubmit={(event) => {
              event.preventDefault();
              const input = formData(event.currentTarget);
              run(() => change('/account/certificate', input), 'Sertifikat sudah terbit.');
            }}
          >
            <label className="field">
              Nama lengkap
              <input
                name="name"
                required
                minLength="2"
                maxLength="70"
                defaultValue={account?.profile?.nickname}
              />
            </label>
            <button className="button primary" disabled={busy}>
              Terbitkan sertifikat <Award size={17} />
            </button>
          </form>
        </section>
      ) : (
        <section className="certificate-layout">
          <CertificateSheet sample />
          <div className="neo-card panel tone-yellow">
            <h2>
              <LockKeyhole size={20} /> Sertifikat masih terkunci
            </h2>
            <p>Kumpulkan lima badge dan selesaikan misi akhir untuk mengklaim sertifikat.</p>
            <div className="button-row">
              <a className="button primary" href="/misi-akhir">
                Lihat misi akhir <ArrowRight size={16} />
              </a>
              <button
                className="button secondary small"
                disabled={busy}
                onClick={() => run(refresh, 'Status terbaru dimuat.')}
              >
                Perbarui status
              </button>
            </div>
          </div>
        </section>
      )}
      <Alert {...{ error, success }} />
    </main>
  );
}

export function VerifyPage({ code, request }) {
  const { busy, error, run } = useSubmit();
  const [certificate, setCertificate] = useState(null);
  useEffect(() => {
    if (code)
      run(async () => setCertificate(await request('/certificates/' + encodeURIComponent(code))));
  }, [code]);
  return (
    <main id="main" className="frame verify-page">
      <a className="back" href="/">
        <ArrowLeft size={16} /> Beranda
      </a>
      <PageHeading
        icon={Award}
        label="Verifikasi publik"
        title="Cek sertifikat Branch Academy"
        text="Cari kode yang tercetak pada PDF atau buka tautan QR-nya."
        tone="lavender"
      />
      <form
        className="neo-card panel stacked-form"
        onSubmit={(event) => {
          event.preventDefault();
          const entered = formData(event.currentTarget).code.trim();
          if (entered)
            window.location.href = '/verifikasi/' + encodeURIComponent(entered.toUpperCase());
        }}
      >
        <label className="field">
          Kode sertifikat
          <input name="code" required maxLength="40" defaultValue={code} placeholder="BA-..." />
        </label>
        <button className="button primary">
          <Search size={17} /> Periksa kode
        </button>
      </form>
      {busy && (
        <p role="status" className="page-status">
          Memeriksa sertifikat…
        </p>
      )}
      <Alert error={error} />
      {certificate && (
        <section className="neo-card panel tone-mint">
          <h2>
            <CheckCircle2 size={21} /> Sertifikat valid
          </h2>
          <p>
            <strong>{certificate.name}</strong> · {certificate.course}
          </p>
          <p>Lulus {formatDay.format(new Date(certificate.passedAt))}</p>
          <code>{certificate.code}</code>
        </section>
      )}
    </main>
  );
}

export function ReviewerPage({ request, account, localReview }) {
  const [key, setKey] = useState('');
  const [queue, setQueue] = useState(null);
  const { busy, error, success, run } = useSubmit();
  const refresh = async (provided) =>
    setQueue(await request('/reviewer/queue', undefined, provided));
  useEffect(() => {
    if (account?.reviewer) run(() => refresh(''));
  }, [account?.reviewer]);
  const unlocked = queue !== null;
  const assign = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const { code, ...input } = formData(form);
    run(async () => {
      await request(
        '/reviewer/learners/' + encodeURIComponent(code.trim()) + '/assignment',
        input,
        key,
      );
      form.reset();
    }, 'Issue sudah ditetapkan.');
  };
  const decide = (event, item) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = formData(form);
    const decision = event.nativeEvent.submitter?.value ?? 'revision';
    run(
      async () => {
        await request(
          '/reviewer/learners/' + item.code + '/decision',
          {
            submissionId: item.task.submissions.at(-1).id,
            decision,
            notes: data.notes,
            checks: Object.fromEntries(checks.map(([check]) => [check, data[check] === 'on'])),
          },
          key,
        );
        await refresh(key);
      },
      decision === 'approved' ? 'PR disetujui.' : 'Catatan revisi dikirim.',
    );
  };
  return (
    <main id="main" className="content-page">
      <PageHeading
        icon={ClipboardCheck}
        label="Reviewer"
        title="Panel review PR"
        text="Tetapkan issue untuk pelajar yang sudah meraih lima badge. Periksa bukti di GitHub sebelum memberi keputusan."
      />
      <Alert {...{ error, success }} />
      {!account?.reviewer && !localReview ? (
        <div className="neo-card panel tone-yellow">
          <p>Akses ini khusus akun reviewer.</p>
        </div>
      ) : !unlocked ? (
        localReview ? (
          <form
            className="neo-card panel stacked-form"
            onSubmit={(event) => {
              event.preventDefault();
              const provided = formData(event.currentTarget).key;
              run(async () => {
                await refresh(provided);
                setKey(provided);
              });
            }}
          >
            <label className="field">
              Kunci reviewer lokal
              <input type="password" name="key" required autoComplete="off" />
            </label>
            <button className="button primary" disabled={busy}>
              Buka panel
            </button>
          </form>
        ) : (
          <button className="button primary" disabled={busy} onClick={() => run(() => refresh(''))}>
            Muat antrean
          </button>
        )
      ) : (
        <>
          <section className="neo-card panel form-panel">
            <h2>Tetapkan issue</h2>
            <form className="stacked-form" onSubmit={assign}>
              <label className="field">
                Kode siswa
                <input name="code" required minLength="20" maxLength="20" />
              </label>
              <label className="field">
                Tautan issue GitHub
                <input name="issue" type="url" required />
              </label>
              <label className="field">
                Judul tugas
                <input name="title" required maxLength="120" />
              </label>
              <label className="field">
                Branch tujuan
                <input name="base" required defaultValue="main" maxLength="80" />
              </label>
              <label className="field">
                Kriteria selesai
                <textarea name="criteria" required rows="3" maxLength="1000" />
              </label>
              <button className="button primary" disabled={busy}>
                Tetapkan tugas <ArrowRight size={17} />
              </button>
            </form>
          </section>
          <div className="block-heading">
            <h2>Antrean review</h2>
            <button
              className="button secondary small"
              disabled={busy}
              onClick={() => run(() => refresh(key))}
            >
              Muat ulang
            </button>
          </div>
          {queue.length === 0 && (
            <p className="neo-card panel">Belum ada pengajuan yang menunggu review.</p>
          )}
          {queue.map((item) => (
            <section className="neo-card panel form-panel" key={item.task.submissions.at(-1).id}>
              <h3>
                {item.name} · {item.task.title}
              </h3>
              <p>
                {item.task.submissions.at(-1).username} · tujuan <code>{item.task.base}</code>
              </p>
              <p className="preserve-lines">{item.task.criteria}</p>
              <div className="button-row">
                <External href={item.task.issue}>Buka issue</External>
                <External href={item.task.submissions.at(-1).url}>Periksa PR</External>
              </div>
              <form className="stacked-form" onSubmit={(event) => decide(event, item)}>
                <fieldset className="review-checks">
                  <legend>Checklist persetujuan</legend>
                  {checks.map(([key, label]) => (
                    <label key={key}>
                      <input name={key} type="checkbox" /> {label}
                    </label>
                  ))}
                </fieldset>
                <label className="field">
                  Catatan reviewer
                  <textarea name="notes" maxLength="1000" rows="3" />
                </label>
                <div className="button-row">
                  <button className="button primary" value="approved" disabled={busy}>
                    Setujui PR <Check size={17} />
                  </button>
                  <button className="button tone-yellow" value="revision" disabled={busy}>
                    Minta revisi
                  </button>
                </div>
              </form>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
