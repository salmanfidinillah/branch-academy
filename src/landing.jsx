import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleDot,
  CircleHelp,
  GitPullRequest,
  Menu,
  TerminalSquare,
  X,
} from 'lucide-react';
import { BadgeArt, CertificateSheet } from './awards.jsx';
import { SignupCard } from './auth.jsx';
import { learningEntry } from '../shared/navigation.js';
import { HeroLogoStream } from './logo-stream.jsx';

export function Brand({ sidebar = false }) {
  return (
    <a
      className={'brand ' + (sidebar ? 'brand-app' : 'brand-public')}
      href="/"
      aria-label="Branch Academy, beranda"
    >
      <img className="brand-icon" src="/mark.svg" width="40" height="40" alt="" />
      <span>
        <strong>Branch Academy</strong>
        {sidebar && <small>Git &amp; GitHub dari Nol</small>}
      </span>
    </a>
  );
}

export function PublicNav({ signed }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="public-header">
      <div className="public-nav">
        <Brand />
        <button
          className="button menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="public-links"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
        <div id="public-links" className={'public-links' + (open ? ' open' : '')}>
          <nav aria-label="Navigasi beranda">
            <a href="/#kurikulum" onClick={close}>
              Kurikulum
            </a>
            <a href="/#cara-belajar" onClick={close}>
              Cara belajar
            </a>
            <a href="/#sertifikat" onClick={close}>
              Sertifikat
            </a>
            <a href="/#faq" onClick={close}>
              Pertanyaan umum
            </a>
          </nav>
          <div className="public-actions">
            {signed ? (
              <a className="nav-button solid" href="/dashboard">
                Dashboard
              </a>
            ) : (
              <>
                <a className="nav-button outline" href="/masuk">
                  Masuk
                </a>
                <a className="nav-button solid" href="/daftar">
                  Daftar gratis
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="frame footer-grid">
        <div className="footer-brand">
          <Brand />
          <p>Platform belajar Git dan GitHub untuk pemula, dalam Bahasa Indonesia.</p>
          <nav className="footer-socials" aria-label="Media sosial Salman Fidinillah">
            <a
              href="https://github.com/salmanfidinillah/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src="/github-logo.svg" alt="" width="20" height="20" />
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/salman-fidinillah/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M5.37 24H.39V7.98h4.98ZM2.88 5.79a2.89 2.89 0 1 1 0-5.78 2.89 2.89 0 0 1 0 5.78ZM24 24h-4.97v-7.8c0-1.86-.04-4.25-2.59-4.25-2.59 0-2.99 2.02-2.99 4.12V24H8.48V7.98h4.77v2.19h.07c.66-1.26 2.29-2.59 4.71-2.59C23.06 7.58 24 10.89 24 15.2Z" />
              </svg>
              LinkedIn
            </a>
          </nav>
        </div>
        <nav aria-label="Belajar" className="footer-links">
          <h2>Belajar</h2>
          <a href="/#kurikulum">Kurikulum</a>
          <a href="/#faq">Pertanyaan umum</a>
          <a href="/verifikasi">Verifikasi sertifikat</a>
        </nav>
        <nav aria-label="Informasi" className="footer-links">
          <h2>Informasi</h2>
          <a href="/privasi">Kebijakan privasi</a>
          <a href="/ketentuan">Ketentuan penggunaan</a>
          <a href="/tentang">Tentang Branch Academy</a>
        </nav>
        <div className="footer-presenter">
          <span>Presented by</span>
          <img
            src="/logos/horizon-transparent.webp"
            alt="Horizon"
            width="92"
            height="92"
            loading="lazy"
          />
        </div>
      </div>
      <div className="frame footer-bottom">
        <span>© 2026 Branch Academy</span>
      </div>
    </footer>
  );
}

const modes = [
  {
    id: 'konsep',
    Icon: BookOpen,
    title: 'Baca konsep singkat',
    text: 'Setiap materi dimulai dari contoh nyata di repo tim, bukan istilah yang dihafalkan.',
  },
  {
    id: 'cek',
    Icon: CircleDot,
    title: 'Cek pemahaman',
    text: 'Dua soal dengan pembahasan di setiap jawaban, sebelum kamu membuka latihan.',
  },
  {
    id: 'praktik',
    Icon: TerminalSquare,
    title: 'Praktik di terminal',
    text: 'Ketik atau klik perintah Git. Hasilnya langsung terlihat di terminal dan grafik commit.',
  },
];

function LabPreview({ mode }) {
  return (
    <figure className="lab-preview" aria-label="Contoh tampilan latihan di Branch Academy">
      <div className="lab-preview-bar">
        <strong>
          {mode === 'praktik'
            ? 'Menyalin Repository dengan git clone'
            : 'Apa Bedanya Git dan GitHub?'}
        </strong>
        <span className="xp-tag">25 XP</span>
      </div>
      {mode === 'konsep' && (
        <div className="lab-preview-body prose-sample">
          <p className="lede">
            Rani memperbaiki typo di README proyek klub. Ia ingin punya catatan perubahan di
            laptopnya dan memberi kesempatan temannya untuk memeriksa hasilnya.
          </p>
          <h3>Riwayat ada di Git</h3>
          <p>
            Git membantu kamu mencatat perkembangan proyek. Saat membuat <code>commit</code>, kamu
            menyimpan snapshot dari perubahan yang sudah kamu pilih.
          </p>
          <pre>
            <code>{'git add README.md\ngit commit -m "Perbaiki typo"'}</code>
          </pre>
        </div>
      )}
      {mode === 'cek' && (
        <div className="lab-preview-body">
          <p className="quiz-q">
            <span>01</span> Rani sudah membuat commit lokal saat koneksi internet putus. Apa yang
            menyimpan commit itu di laptop?
          </p>
          <div className="quiz-opt chosen">
            <i>A</i> Git <Check size={16} />
          </div>
          <div className="quiz-opt">
            <i>B</i> GitHub Issues
          </div>
          <div className="quiz-opt">
            <i>C</i> Halaman profil GitHub
          </div>
          <p className="quiz-feedback">
            <Check size={15} /> Benar. Commit disimpan di repo lokal oleh Git, jadi tetap aman tanpa
            internet.
          </p>
        </div>
      )}
      {mode === 'praktik' && (
        <div className="lab-preview-body split">
          <div className="split-left">
            <h3>Instruksi</h3>
            <ol>
              <li>Lihat alamat remote pada kartu latihan.</li>
              <li>
                Clone repo, lalu cek apakah branch <code>main</code> aktif.
              </li>
            </ol>
          </div>
          <div className="split-right terminal-sample">
            <div className="term-bar">
              <span className="term-dots">
                <i />
                <i />
                <i />
              </span>
              <strong>Terminal latihan</strong>
              <span className="term-branch">main</span>
            </div>
            <pre>
              {
                '$ git clone https://git.branch-academy.example/web-klub.git\nCloning into web-klub...\nRepo lokal siap. Branch aktif: main.\n$ git status\nOn branch main\nWorking tree bersih.'
              }
            </pre>
          </div>
        </div>
      )}
    </figure>
  );
}

function LearningModel({ signed }) {
  const [active, setActive] = useState('praktik');
  const mode = modes.find((item) => item.id === active);
  return (
    <div className="model-grid">
      <div className="model-list" role="group" aria-label="Tahap belajar">
        {modes.map(({ id, Icon, title, text }) => (
          <article key={id} className={'model-card' + (active === id ? ' active' : '')}>
            <button
              type="button"
              className="model-select"
              aria-pressed={active === id}
              aria-controls="learning-preview"
              onClick={() => setActive(id)}
            >
              <span className="model-icon">
                <Icon size={19} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
            </button>
            {active === id && (
              <a className="button secondary small" href={learningEntry(signed, '/lab/M01')}>
                Coba materi pertama <ChevronRight size={15} />
              </a>
            )}
          </article>
        ))}
      </div>
      <div
        id="learning-preview"
        className="model-stage"
        role="region"
        aria-label={'Pratinjau: ' + mode.title}
      >
        <LabPreview mode={active} />
      </div>
    </div>
  );
}

const questions = [
  [
    'Apa bedanya Git dan GitHub?',
    'Git mencatat perubahan file dalam riwayat commit. GitHub menjadi tempat menyimpan repo dan membahas perubahan bersama tim.',
  ],
  [
    'Perlu memasang Git untuk mulai?',
    'Kamu bisa membuka materi pertama dan memakai terminal latihan langsung dari browser. Git di komputer berguna saat kamu mengerjakan misi akhir di GitHub.',
  ],
  [
    'Kapan misi kelas terbuka?',
    'Selesaikan semua materi dalam satu kelas untuk membuka misinya. Kelulusan pertama memberi 50 XP dan satu badge.',
  ],
  [
    'Bagaimana cara mendapat sertifikat?',
    'Raih lima badge, kerjakan issue yang diberikan reviewer, lalu kirim tautan pull request yang sudah di-merge. Setelah disetujui, konfirmasi nama dan unduh sertifikat PDF dengan kode dan QR.',
  ],
];

export function CourseCard({ course, progress }) {
  const done = progress.badges.includes(course.id);
  return (
    <a className="path-card" href={'/kelas/' + course.id}>
      <div className={'path-art tone-' + course.color}>
        <BadgeArt courseId={course.id} size={72} />
        <span className="pill">{done ? 'Lulus' : 'Bab ' + course.id.slice(1)}</span>
      </div>
      <div className="path-body">
        <h3>{course.title}</h3>
        <p>{course.summary}</p>
      </div>
      <div className="path-bottom">
        <span>{course.count} materi · 1 misi</span>
        <b>{course.count * 25 + 50} XP</b>
      </div>
    </a>
  );
}

export function Landing({ catalog, progress, config, authClient, signed, afterAuth, enterLocal }) {
  const card = <SignupCard {...{ config, authClient, signed, afterAuth, enterLocal }} />;
  return (
    <main id="main" className="landing">
      <section className="hero" aria-labelledby="landing-title">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-title-wrap">
              <h1 id="landing-title">
                <span className="hero-first-line">
                  Belajar Git dan
                  <img
                    className="orbit-logo hero-title-logo"
                    src="/logos/github-transparent.webp"
                    alt=""
                    aria-hidden="true"
                    width="96"
                    height="96"
                    fetchPriority="high"
                  />
                </span>
                <span className="hero-second-line">GitHub dari nol</span>
              </h1>
            </div>
            <p>
              Mulai dari membaca sebuah repo, buat commit pertamamu, lalu kirim pull request
              sendiri. Semua dilatih langsung di browser, dalam Bahasa Indonesia.
            </p>
            <div className="hero-actions">
              <a className="button primary large" href={learningEntry(signed)}>
                Mulai belajar gratis
              </a>
              <a className="button secondary large" href="#kurikulum">
                Lihat kurikulum
              </a>
            </div>
            <ul className="hero-facts" aria-label="Ringkasan">
              <li>
                <b>18</b> materi<span className="hero-fact-detail"> dengan latihan</span>
              </li>
              <li>
                <b>5</b> misi<span className="hero-fact-detail"> dan badge</span>
              </li>
              <li>
                <b>1</b> sertifikat<span className="hero-fact-detail"> terverifikasi</span>
              </li>
            </ul>
          </div>
          <div className="hero-card">{card}</div>
        </div>
      </section>
      <section className="landing-section" id="kurikulum">
        <div className="frame">
          <div className="section-title center section-with-logo">
            <img
              className="orbit-logo section-logo git-section-logo"
              src="/logos/git-transparent.webp"
              width="84"
              height="84"
              alt=""
              aria-hidden="true"
              loading="lazy"
            />
            <h2>Lima bab, dari repo pertama sampai merge conflict</h2>
            <p>
              Selesaikan materi satu per satu. Setiap bab ditutup dengan misi yang memberi badge.
            </p>
          </div>
          <div className="path-grid">
            {catalog?.courses.map((course) => (
              <CourseCard key={course.id} {...{ course, progress }} />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section dark-section" id="cara-belajar">
        <div className="frame">
          <div className="section-title center on-dark section-with-logo">
            <img
              className="orbit-logo section-logo copilot-section-logo"
              src="/logos/copilot-transparent.webp"
              width="84"
              height="84"
              alt=""
              aria-hidden="true"
              loading="lazy"
            />
            <h2>Cara belajar yang langsung dipraktikkan</h2>
            <p>
              Tiga tahap yang sama di setiap materi, supaya kamu selalu tahu langkah berikutnya.
            </p>
          </div>
          <LearningModel signed={signed} />
        </div>
      </section>

      <section className="landing-section" aria-labelledby="git-preview-title">
        <div className="frame gv-intro">
          <div className="gv-intro-copy">
            <span className="gv-intro-label">KENALI GIT SECARA VISUAL</span>
            <h2 id="git-preview-title">
              Bukan cuma mengetik.
              <br />
              Lihat apa yang berubah.
            </h2>
            <p>
              Dari file yang diedit hingga commit yang dikirim ke GitHub. Coba langkah dasar dan
              lihat hasilnya, satu per satu.
            </p>
            <a className="button primary" href={learningEntry(signed, '/visualisasi-git')}>
              Coba visualisasi Git <ArrowRight size={18} />
            </a>
            <small>Halaman eksperimen tersendiri. Progres materi tetap aman.</small>
          </div>
          <div
            className="gv-intro-demo"
            aria-label="Contoh alur: pilih perubahan, simpan commit, kirim ke GitHub"
          >
            <div className="gv-intro-toolbar">
              <TerminalSquare size={18} />
              <span>Dari perubahan ke riwayat</span>
              <span aria-hidden="true">● ● ●</span>
            </div>
            <ol>
              <li>
                <span>01</span>
                <div>
                  <strong>Pilih perubahan</strong>
                  <code>git add index.html</code>
                </div>
                <Check size={18} />
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Simpan snapshot</strong>
                  <code>git commit -m "Halaman awal"</code>
                </div>
                <Check size={18} />
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Kirim ke GitHub</strong>
                  <code>git push origin main</code>
                </div>
                <ArrowRight size={18} />
              </li>
            </ol>
            <p>Git menyimpan riwayat lokal. GitHub menyimpan salinan remote.</p>
          </div>
        </div>
      </section>

      <section className="purple-band" id="sertifikat">
        <div className="frame band-grid">
          <div className="band-copy">
            <h2>Buktikan dengan pull request sungguhan</h2>
            <p>
              Setelah lima badge terkumpul, reviewer menetapkan satu issue di GitHub. Kirim pull
              request yang sudah di-merge, lalu unduh sertifikat PDF dengan kode verifikasi dan QR.
            </p>
            <ul className="band-steps">
              <li>
                <GitPullRequest size={18} /> Kerjakan issue dari reviewer
              </li>
              <li>
                <Check size={18} /> Reviewer memeriksa bukti di GitHub
              </li>
              <li>
                <BookOpen size={18} /> Sertifikat terbit dan bisa diverifikasi publik
              </li>
            </ul>
            <a className="button secondary" href="/verifikasi">
              Cek kode sertifikat <ArrowRight size={16} />
            </a>
          </div>
          <CertificateSheet sample />
        </div>
      </section>

      <section className="landing-section faq-band" id="faq">
        <div className="frame faq-layout">
          <div className="section-title">
            <CircleHelp size={30} />
            <h2>Pertanyaan umum</h2>
          </div>
          <div>
            {questions.map(([question, answer]) => (
              <details className="faq" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing" id="mulai">
        <div className="frame closing-grid">
          <div className="closing-copy">
            <h2>Mulai dari repo pertamamu</h2>
            <p>Masuk atau buat akun gratis untuk mulai belajar. Progresmu tersimpan di akunmu.</p>
          </div>
          <div className="hero-card">{card}</div>
        </div>
        <HeroLogoStream yFraction={0.96} />
      </section>
    </main>
  );
}
