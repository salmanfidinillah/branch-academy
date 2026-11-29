import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Flame,
  FolderGit2,
  GitPullRequest,
  LockKeyhole,
  Medal,
  Trophy,
  Zap,
} from 'lucide-react';
import { chapterActivities, learningSequence } from '../shared/catalog.js';
import { BadgeArt } from './awards.jsx';
import { Avatar } from './shell.jsx';

export function PageHeading({ icon: Icon, label, title, text, tone = 'blue' }) {
  return (
    <section className={'page-heading neo-card tone-' + tone}>
      <span className="icon-tile">
        <Icon size={26} />
      </span>
      <div>
        <span className="eyebrow">{label}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}

const cleanTitle = (title) => title.replaceAll('\x60', '');

function progressData(catalog, progress) {
  const completed = catalog.lessons.filter((lesson) =>
    progress.completed.includes(lesson.id),
  ).length;
  const percentage = Math.round((completed / catalog.lessons.length) * 100);
  const sequence = learningSequence(catalog);
  const available = (item) =>
    !progress.completed.includes(item.id) &&
    (item.questions ||
      chapterActivities(catalog, item.course)
        .filter((activity) => activity.questions)
        .every((activity) => progress.completed.includes(activity.id)));
  const last = sequence.find((item) => item.id === progress.lastTarget && available(item));
  const next = last ?? sequence.find(available);
  return { completed, percentage, next };
}

function ProgressBar({ label, value }) {
  return (
    <div className="progress-row">
      <div>
        <strong>{label}</strong>
        <span className="pill">{value}%</span>
      </div>
      <progress value={value} max={100} aria-label={label} />
    </div>
  );
}

function roadmap(catalog, progress, account, completed) {
  const task = account?.finalTask;
  const steps = [
    {
      title: 'Belajar 18 materi',
      detail: completed + ' dari ' + catalog.lessons.length + ' materi selesai',
      done: completed === catalog.lessons.length,
      href: '/belajar',
      Icon: BookOpen,
    },
    {
      title: 'Lulus 5 misi kelas',
      detail: progress.badges.length + ' dari 5 badge diraih',
      done: progress.badges.length === 5,
      href: '/belajar',
      Icon: Medal,
    },
    {
      title: 'Misi akhir di GitHub',
      detail:
        task?.status === 'approved'
          ? 'PR disetujui reviewer'
          : task
            ? 'Tugas dari reviewer sudah ada'
            : account?.eligible
              ? 'Minta reviewer menetapkan issue'
              : 'Terbuka setelah 5 badge',
      done: task?.status === 'approved',
      href: '/misi-akhir',
      Icon: GitPullRequest,
    },
    {
      title: 'Klaim sertifikat',
      detail: account?.certificate
        ? 'Sertifikat sudah terbit'
        : task?.status === 'approved'
          ? 'Konfirmasi namamu dan unduh PDF'
          : 'Terbuka setelah PR disetujui',
      done: Boolean(account?.certificate),
      href: '/sertifikat',
      Icon: Award,
    },
  ];
  const current = steps.findIndex((step) => !step.done);
  return steps.map((step, index) => ({
    ...step,
    state: step.done ? 'done' : index === current ? 'current' : 'later',
  }));
}

export function Dashboard({ catalog, progress, account }) {
  const { completed, percentage, next } = progressData(catalog, progress);
  const steps = roadmap(catalog, progress, account, completed);
  const started = progress.completed.length > 0;
  const finishedAll = !next;
  const stats = [
    ['XP', progress.xp, 'dari maksimum 800', 'blue', Zap],
    ['Streak', progress.streak + ' hari', 'belajar berurutan (WIB)', 'soft-yellow', Flame],
    [
      'Materi',
      completed + '/' + catalog.lessons.length,
      percentage + '% selesai',
      'mint',
      BookOpen,
    ],
    ['Badge', progress.badges.length + '/5', 'dari misi kelas', 'lavender', Medal],
  ];
  return (
    <main id="main" className="content-page dashboard-page">
      <section className="dashboard-hero neo-card tone-blue">
        <div className="dashboard-intro">
          <div className="welcome">
            <Avatar account={account} size="large" />
            <div>
              <span className="pill">Dashboard</span>
              <h1>
                {started ? 'Halo lagi' : 'Selamat datang'}
                {account?.profile?.nickname ? ', ' + account.profile.nickname : ''}!
              </h1>
            </div>
          </div>
          <div className="next-step">
            <span className="eyebrow dashboard-next-label">
              <BookOpen size={15} aria-hidden="true" />
              {started ? 'Lanjutkan dari sini' : 'Mulai dari sini'}
            </span>
            <h2>{next ? cleanTitle(next.title) : 'Semua materi selesai'}</h2>
            <p>
              {next
                ? next.questions
                  ? 'Baca konsep, jawab 2 soal, lalu praktik di terminal. Sekitar 10 menit.'
                  : 'Misi kelas: terapkan semua yang sudah kamu pelajari di bab ini.'
                : 'Lanjutkan ke misi akhir untuk mengirim pull request sungguhan di GitHub.'}
            </p>
            <a className="button primary large" href={next ? '/lab/' + next.id : '/misi-akhir'}>
              {finishedAll
                ? 'Buka misi akhir'
                : started
                  ? 'Lanjutkan belajar'
                  : 'Mulai materi pertama'}{' '}
              <ArrowRight size={19} />
            </a>
          </div>
        </div>
        <div className="focus-card neo-card tone-mint">
          <span className="eyebrow">Progres materi</span>
          <div
            className="dashboard-progress-ring"
            style={{ '--dashboard-progress': percentage + '%' }}
          >
            <strong className="focus-percent">{percentage}%</strong>
          </div>
          <span className="dashboard-progress-detail">
            {completed} dari {catalog.lessons.length} materi selesai
          </span>
          <progress value={percentage} max={100} aria-label="Progres materi" />
          <div className="focus-foot">
            <Flame size={17} />{' '}
            {progress.streak > 0
              ? 'Streak ' + progress.streak + ' hari. Pertahankan!'
              : 'Belajar hari ini untuk mulai streak.'}
          </div>
        </div>
      </section>

      <div className="stats-grid">
        {stats.map(([label, value, helper, tone, Icon]) => (
          <article key={label} className={'stat neo-card tone-' + tone}>
            <span>{label}</span>
            <span className="dashboard-stat-icon" aria-hidden="true">
              <Icon size={19} strokeWidth={1.8} />
            </span>
            <strong>{value}</strong>
            <p>{helper}</p>
          </article>
        ))}
      </div>

      <div className="block-heading">
        <div>
          <span className="eyebrow">Peta perjalanan</span>
          <h2>Dari nol sampai sertifikat</h2>
        </div>
      </div>
      <ol className="roadmap">
        {steps.map(({ title, detail, state, href, Icon }, index) => (
          <li key={title} className={'roadmap-step ' + state}>
            <a
              className="neo-card"
              href={state === 'later' && index > 1 ? undefined : href}
              aria-current={state === 'current' ? 'step' : undefined}
              aria-disabled={state === 'later' && index > 1 ? true : undefined}
            >
              <span className="roadmap-icon">
                {state === 'done' ? (
                  <Check size={20} />
                ) : state === 'later' && index > 1 ? (
                  <LockKeyhole size={18} />
                ) : (
                  <Icon size={20} />
                )}
              </span>
              <span>
                <small>Langkah {index + 1}</small>
                <strong>{title}</strong>
                <em>{detail}</em>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </main>
  );
}

export function Paths({ catalog, progress }) {
  const { percentage, next } = progressData(catalog, progress);
  return (
    <main id="main" className="content-page learning-paths">
      <PageHeading
        icon={BookOpen}
        label="Belajar"
        title="Git & GitHub dari Nol"
        text="Lima bab. Setiap materi punya tiga tahap: baca konsep, jawab 2 soal, lalu praktik di terminal."
        tone="mint"
      />
      <div className="neo-card panel">
        <ProgressBar label="Penyelesaian materi" value={percentage} />
      </div>
      <div className="block-heading">
        <h2>Daftar materi</h2>
        <a className="button primary small" href={next ? '/lab/' + next.id : '/misi-akhir'}>
          {next ? 'Lanjutkan belajar' : 'Buka misi akhir'} <ArrowRight size={16} />
        </a>
      </div>
      <div className="path-chapters">
        {catalog.courses.map((course) => {
          const items = chapterActivities(catalog, course.id);
          const count = items.filter((item) => progress.completed.includes(item.id)).length;
          const missionOpen = items
            .filter((item) => item.questions)
            .every((item) => progress.completed.includes(item.id));
          return (
            <details
              className="neo-card path-chapter"
              key={course.id}
              open={course.id === next?.course || undefined}
            >
              <summary>
                <span className={'icon-tile tone-' + course.color}>
                  {Number(course.id.slice(1))}
                </span>
                <span>
                  <strong>{course.title}</strong>
                  <small>{course.summary}</small>
                </span>
                <span className="pill">
                  {count}/{items.length}
                </span>
                <ChevronRight className="chapter-chevron" size={18} aria-hidden="true" />
              </summary>
              <ol>
                {items.map((item) => {
                  const done = progress.completed.includes(item.id);
                  const locked = !item.questions && !missionOpen;
                  return (
                    <li key={item.id}>
                      <a
                        href={locked ? undefined : '/lab/' + item.id}
                        aria-disabled={locked || undefined}
                        className={
                          (next?.id === item.id ? 'current' : '') + (done ? ' completed' : '')
                        }
                      >
                        {done ? (
                          <Check size={18} />
                        ) : locked ? (
                          <LockKeyhole size={17} />
                        ) : item.questions ? (
                          <BookOpen size={17} />
                        ) : (
                          <Trophy size={17} />
                        )}
                        <span>
                          {cleanTitle(item.title)}
                          <small>
                            {done
                              ? 'Selesai'
                              : locked
                                ? 'Selesaikan semua materi bab ini dulu'
                                : item.questions
                                  ? 'Konsep · cek konsep · praktik'
                                  : 'Misi kelas · gabungan keterampilan bab ini'}
                          </small>
                        </span>
                        <em className={'xp' + (done ? ' done' : '')}>
                          {done ? 'Selesai' : (item.questions ? 25 : 50) + ' XP'}
                        </em>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </details>
          );
        })}
      </div>
    </main>
  );
}

export function CoursePage({ course, catalog, progress }) {
  const items = catalog.lessons.filter((item) => item.course === course.id);
  const mission = catalog.missions.find((item) => item.course === course.id);
  const count = items.filter((item) => progress.completed.includes(item.id)).length;
  return (
    <main id="main" className="content-page learning-course">
      <a href="/belajar" className="back">
        <ArrowLeft size={17} /> Belajar
      </a>
      <PageHeading
        icon={FolderGit2}
        label={'Bab ' + course.id.slice(1)}
        title={course.title}
        text={course.summary}
        tone={course.color}
      />
      <div className="neo-card panel">
        <ProgressBar
          label={count + ' dari ' + items.length + ' materi selesai'}
          value={Math.round((count / items.length) * 100)}
        />
      </div>
      <div className="block-heading">
        <h2>Materi bab ini</h2>
      </div>
      <div className="lesson-list">
        {items.map((item, i) => (
          <a key={item.id} href={'/lab/' + item.id} className="neo-card lesson-row">
            <span className="icon-tile tone-mint">
              {progress.completed.includes(item.id) ? (
                <Check size={20} />
              ) : (
                String(i + 1).padStart(2, '0')
              )}
            </span>
            <span>
              <strong>{cleanTitle(item.title)}</strong>
              <small>Dua soal · satu latihan · 25 XP</small>
            </span>
            <ChevronRight size={20} />
          </a>
        ))}
      </div>
      <div className="neo-card mission-banner tone-yellow">
        <BadgeArt courseId={course.id} size={53} />
        <div>
          <span className="eyebrow">Misi Kelas · 50 XP</span>
          <h2>{mission.title}</h2>
          <p>
            {count === items.length
              ? 'Selesaikan misi untuk meraih badge ' + course.badge + '.'
              : 'Selesaikan semua materi untuk membuka misi kelas.'}
          </p>
        </div>
        {count === items.length ? (
          <a className="button primary" href={'/lab/' + mission.id}>
            Buka misi <ArrowRight size={17} />
          </a>
        ) : (
          <LockKeyhole size={20} />
        )}
      </div>
    </main>
  );
}

export function Badges({ catalog, progress }) {
  return (
    <main id="main" className="content-page">
      <PageHeading
        icon={Medal}
        label="Pencapaian"
        title="Koleksi badge"
        text={
          progress.badges.length + ' dari 5 badge diraih. Satu badge didapat dari satu misi kelas.'
        }
        tone="lavender"
      />
      <div className="path-grid app-path-grid">
        {catalog.courses.map((course) => {
          const earned = progress.badges.includes(course.id);
          return (
            <article
              className={'neo-card badge-card tone-' + course.color}
              data-earned={earned}
              key={course.id}
            >
              <div className="badge-display">
                <BadgeArt courseId={course.id} size={84} />
              </div>
              <h3>{course.badge}</h3>
              <p>{course.summary}</p>
              {earned ? (
                <span className="pill tone-mint">
                  <Check size={15} /> Diraih
                </span>
              ) : (
                <a className="text-link" href={'/kelas/' + course.id}>
                  <LockKeyhole size={15} /> Buka bab {Number(course.id.slice(1))}
                </a>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
