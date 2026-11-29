import React, { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { BadgeArt } from './awards.jsx';
import { returnPath, withReturn } from '../shared/navigation.js';

const errorLabels = {
  'auth/invalid-credential': 'Email atau kata sandi belum cocok.',
  'auth/invalid-email': 'Format email belum benar.',
  'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk.',
  'auth/weak-password': 'Gunakan kata sandi minimal 8 karakter.',
  'auth/popup-closed-by-user': 'Jendela masuk ditutup. Kamu bisa mencoba lagi.',
  'auth/popup-blocked': 'Browser memblokir jendela masuk Google. Izinkan pop-up lalu coba lagi.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Tunggu sebentar dan coba lagi.',
  'auth/network-request-failed': 'Koneksi terputus. Coba lagi.',
};

const benefits = [
  'Progres, XP, dan badge tersimpan di akunmu',
  'Bisa lanjut dari perangkat mana saja',
  'Sertifikat resmi dengan kode verifikasi',
];
const localBenefits = [
  'Tanpa kata sandi, langsung mulai',
  'Progres dan XP tersimpan di browser ini',
  'Mode ini untuk mencoba di komputer sendiri',
];

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1H12v2.98h5.35c-.5 2.4-2.5 3.5-5.35 3.5a5.9 5.9 0 1 1 0-11.8c1.5 0 2.8.55 3.8 1.45l2.2-2.2A9 9 0 0 0 12 3a9 9 0 1 0 0 18c5.2 0 8.6-3.65 8.6-8.8 0-.6-.05-1.05-.15-1.1z"
      />
    </svg>
  );
}

export function useAuth({ authClient, afterAuth }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const run = async (action) => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(
        errorLabels[failure.code] ||
          (failure.code
            ? 'Layanan akun belum bisa memproses permintaan. Coba lagi.'
            : failure.message),
      );
    } finally {
      setBusy(false);
    }
  };
  const verificationSettings = {
    url: new URL(withReturn('/verifikasi-email', returnPath(location.search)), location.origin)
      .href,
  };
  const google = () =>
    run(async () => {
      const result = await authClient.signInWithPopup(
        authClient.auth,
        new authClient.GoogleAuthProvider(),
      );
      await afterAuth(result.user);
    });
  const withEmail = (event, mode) => {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      const {
        auth,
        createUserWithEmailAndPassword,
        sendEmailVerification,
        sendPasswordResetEmail,
        signInWithEmailAndPassword,
      } = authClient;
      if (mode === 'reset') {
        try {
          await sendPasswordResetEmail(auth, email);
        } catch (failure) {
          if (failure.code !== 'auth/user-not-found') throw failure;
        }
        setMessage('Jika email terdaftar, tautan reset akan masuk ke kotak suratmu.');
        return;
      }
      if (mode === 'register') {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        try {
          await sendEmailVerification(result.user, verificationSettings);
        } finally {
          await afterAuth(result.user);
        }
        return;
      }
      await afterAuth((await signInWithEmailAndPassword(auth, email, password)).user);
    });
  };
  return { busy, message, error, run, setMessage, google, withEmail, verificationSettings };
}

function PasswordField({ register }) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>
        Kata sandi{register && <span className="muted"> (minimal 8 karakter)</span>}
      </label>
      <div className="auth-password">
        <input
          id={id}
          required
          name="password"
          type={show ? 'text' : 'password'}
          minLength={register ? 8 : undefined}
          autoComplete={register ? 'new-password' : 'current-password'}
        />
        <button
          type="button"
          aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          onClick={() => setShow(!show)}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

/* Kartu daftar untuk hero dan penutup landing. */
export function SignupCard({ config, authClient, signed, afterAuth, enterLocal }) {
  const [emailOpen, setEmailOpen] = useState(false);
  const { busy, error, run, google, withEmail } = useAuth({ authClient, afterAuth });
  const local = config?.mode === 'local';
  if (signed) {
    return (
      <div className="signup-card">
        <h2>Selamat datang kembali</h2>
        <p className="signup-note">Lanjutkan belajar dari materi terakhirmu.</p>
        <a className="button primary large" href="/dashboard">
          Buka dashboard <ArrowRight size={18} />
        </a>
      </div>
    );
  }
  if (local) {
    return (
      <div className="signup-card">
        <h2>Mulai belajar sekarang</h2>
        <p className="signup-note">
          Mode lokal tidak memakai kata sandi. Progresmu tersimpan di browser ini.
        </p>
        <button className="button primary large" disabled={busy} onClick={() => run(enterLocal)}>
          <LogIn size={18} /> {busy ? 'Membuka…' : 'Buka ruang belajar'}
        </button>
        {error && (
          <p className="feedback failure" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="signup-card">
      <h2>
        <span className="signup-title-default">Buat akun gratis kamu</span>
        <span className="signup-title-mobile">Mulai belajar gratis</span>
      </h2>
      <button className="button primary large" disabled={!authClient || busy} onClick={google}>
        <GoogleMark /> Lanjutkan dengan Google
      </button>
      <div className="auth-or">
        <span>atau</span>
      </div>
      {!emailOpen ? (
        <button
          className="button secondary large"
          disabled={!authClient}
          onClick={() => setEmailOpen(true)}
        >
          <Mail size={18} /> Daftar dengan email
        </button>
      ) : (
        <form className="stacked-form" onSubmit={(event) => withEmail(event, 'register')}>
          <label className="field">
            Email
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder="kamu@email.com"
              autoFocus
            />
          </label>
          <PasswordField register />
          <button className="button primary" disabled={busy}>
            {busy ? 'Memproses…' : 'Buat akun'} <ArrowRight size={16} />
          </button>
        </form>
      )}
      {error && (
        <p className="feedback failure" role="alert">
          {error}
        </p>
      )}
      <p className="signup-legal">
        Dengan melanjutkan, kamu menyetujui <a href="/ketentuan">Ketentuan Penggunaan</a> dan{' '}
        <a href="/privasi">Kebijakan Privasi</a>.
      </p>
      <p className="signup-alt">
        Sudah punya akun? <a href="/masuk">Masuk</a>
        <span className="signup-first-lesson">
          {' '}
          · <a href={withReturn('/masuk', '/lab/M01')}>Coba materi pertama</a>
        </span>
      </p>
    </div>
  );
}

export function AuthPage({ path, config, authClient, session, afterAuth, recheck, enterLocal }) {
  const register = path === '/daftar';
  const reset = path === '/lupa-sandi';
  const verify = path === '/verifikasi-email';
  const { busy, message, error, run, setMessage, google, withEmail, verificationSettings } =
    useAuth({ authClient, afterAuth });
  const local = config.mode === 'local';
  const authReady = !!authClient;
  const lanjut = new URLSearchParams(location.search).get('lanjut');
  const withNext = (target) => target + (lanjut ? '?lanjut=' + encodeURIComponent(lanjut) : '');
  const checkEmail = () =>
    run(async () => {
      if (!session) {
        location.href = withNext('/masuk');
        return;
      }
      await authClient.reload(session);
      if (!session.emailVerified)
        throw new Error('Email belum terverifikasi. Buka tautan di emailmu, lalu coba lagi.');
      await recheck(session);
      await afterAuth(session);
    });
  const mode = reset ? 'reset' : register ? 'register' : 'login';
  const back = (
    <a className="back" href="/">
      <ArrowLeft size={16} /> Beranda
    </a>
  );
  const heading = local
    ? 'Masuk ke ruang belajar'
    : verify
      ? 'Cek email kamu'
      : reset
        ? 'Atur ulang kata sandi'
        : register
          ? 'Buat akun gratis'
          : 'Selamat datang kembali';
  const subheading = local
    ? 'Mode lokal tidak memakai kata sandi. Progresmu tersimpan di browser ini.'
    : verify
      ? session?.email
        ? 'Kami mengirim tautan verifikasi ke ' +
          session.email +
          '. Klik tautannya, lalu kembali ke sini.'
        : 'Buka email dari Branch Academy dan klik tautan verifikasi.'
      : reset
        ? 'Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.'
        : register
          ? 'Satu menit saja. Setelah itu kamu langsung bisa mulai belajar.'
          : 'Lanjutkan dari materi terakhirmu.';

  return (
    <main id="main" className="auth-page">
      <div className="auth-grid frame">
        <aside className="auth-art">
          <div>
            <h2>Git &amp; GitHub dari Nol</h2>
            <p>
              18 materi, 5 misi, dan 1 sertifikat. Semua berbahasa Indonesia dan bisa dipelajari
              dari browser.
            </p>
            <ul className="auth-benefits">
              {(local ? localBenefits : benefits).map((text) => (
                <li key={text}>
                  <Check size={17} /> {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="auth-patches" aria-hidden="true">
            {['C01', 'C02', 'C03', 'C04', 'C05'].map((id) => (
              <BadgeArt key={id} courseId={id} size={43} />
            ))}
          </div>
        </aside>
        <section className="neo-card auth-panel">
          {back}
          {!local && !verify && !reset && (
            <nav className="auth-tabs" aria-label="Pilih masuk atau daftar">
              <a aria-current={!register ? 'page' : undefined} href={withNext('/masuk')}>
                Masuk
              </a>
              <a aria-current={register ? 'page' : undefined} href={withNext('/daftar')}>
                Daftar
              </a>
            </nav>
          )}
          <h1>{heading}</h1>
          <p>{subheading}</p>
          {local ? (
            <form
              className="stacked-form"
              onSubmit={(event) => {
                event.preventDefault();
                run(enterLocal);
              }}
            >
              <button className="button primary large" disabled={busy}>
                <LogIn size={18} /> {busy ? 'Membuka ruang belajar…' : 'Buka ruang belajar'}
              </button>
            </form>
          ) : verify ? (
            <div className="stacked-form">
              <button className="button primary" disabled={!authReady || busy} onClick={checkEmail}>
                <ShieldCheck size={17} /> Aku sudah verifikasi
              </button>
              {session && (
                <button
                  className="button secondary"
                  disabled={!authReady || busy}
                  onClick={() =>
                    run(async () => {
                      await authClient.sendEmailVerification(session, verificationSettings);
                      setMessage(
                        'Tautan verifikasi dikirim ulang. Periksa kotak masuk atau folder spam.',
                      );
                    })
                  }
                >
                  <Mail size={17} /> Kirim ulang tautan
                </button>
              )}
              <p className="auth-link">
                Salah email? <a href={withNext('/daftar')}>Daftar dengan email lain</a>
              </p>
            </div>
          ) : (
            <>
              <form className="stacked-form" onSubmit={(event) => withEmail(event, mode)}>
                <label className="field">
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="kamu@email.com"
                  />
                </label>
                {!reset && <PasswordField register={register} />}
                {!reset && !register && (
                  <a className="text-link" href={withNext('/lupa-sandi')}>
                    Lupa kata sandi?
                  </a>
                )}
                <button className="button primary" disabled={!authReady || busy}>
                  {busy
                    ? 'Memproses…'
                    : reset
                      ? 'Kirim tautan reset'
                      : register
                        ? 'Buat akun'
                        : 'Masuk'}{' '}
                  <ArrowRight size={16} />
                </button>
              </form>
              {!reset && (
                <>
                  <div className="auth-or">
                    <span>atau</span>
                  </div>
                  <button
                    className="button secondary google-button"
                    disabled={!authReady || busy}
                    onClick={google}
                  >
                    <GoogleMark /> Lanjutkan dengan Google
                  </button>
                </>
              )}
              {reset && (
                <p className="auth-link">
                  <a href={withNext('/masuk')}>Kembali ke halaman masuk</a>
                </p>
              )}
            </>
          )}
          {message && (
            <p className="feedback success" role="status">
              {message}
            </p>
          )}
          {error && (
            <p className="feedback failure" role="alert">
              {error}
            </p>
          )}
          <p className="auth-legal">
            Dengan melanjutkan, kamu menyetujui <a href="/ketentuan">Ketentuan penggunaan</a> dan{' '}
            <a href="/privasi">Kebijakan privasi</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
