import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import '@fontsource-variable/figtree';
import '@fontsource-variable/jetbrains-mono';
import { Landing, PublicFooter, PublicNav } from './landing.jsx';
import { InformationPage, informationPaths } from './information.jsx';
import { Shell } from './shell.jsx';
import { AuthPage } from './auth.jsx';
import {
  accessRedirect,
  postLoginDestination,
  returnPath,
  withReturn,
} from '../shared/navigation.js';
import { api } from './lib/api.js';
import { AppBoundary, ErrorPage, Loading } from './components/page-feedback.jsx';
import './base.css';
import './site.css';
import './app.css';

const Workspace = lazy(() =>
  import('./workspace.jsx').then((module) => ({ default: module.Workspace })),
);
const GitVisualizer = lazy(() =>
  import('./git-visualizer.jsx').then((module) => ({ default: module.GitVisualizer })),
);
const learningPage = (name) =>
  lazy(() => import('./learning.jsx').then((module) => ({ default: module[name] })));
const accountPage = (name) =>
  lazy(() => import('./account.jsx').then((module) => ({ default: module[name] })));
const Dashboard = learningPage('Dashboard');
const Paths = learningPage('Paths');
const CoursePage = learningPage('CoursePage');
const Badges = learningPage('Badges');
const CertificatePage = accountPage('CertificatePage');
const FinalPage = accountPage('FinalPage');
const ProfilePage = accountPage('ProfilePage');
const ReviewerPage = accountPage('ReviewerPage');
const VerifyPage = accountPage('VerifyPage');
const Onboarding = lazy(() =>
  import('./onboarding.jsx').then((module) => ({ default: module.Onboarding })),
);
const blank = { completed: [], badges: [], xp: 0, streak: 0, lastTarget: null };
const authPaths = ['/masuk', '/daftar', '/lupa-sandi', '/verifikasi-email'];
const publicPaths = ['/', ...authPaths, ...informationPaths];
const movedPaths = {
  '/jalur': '/belajar',
  '/simulasi': '/belajar',
  '/progres': '/dashboard',
  '/pengaturan': '/profil',
};

function Locked({ verified, path }) {
  const destination = path + location.hash;
  const login = withReturn('/masuk', destination);
  return (
    <main id="main" className="frame verify-page">
      <div className="neo-card panel tone-yellow">
        <h1>
          <LockKeyhole size={24} /> {verified ? 'Masuk untuk melanjutkan' : 'Verifikasi email dulu'}
        </h1>
        <p>
          {verified
            ? 'Masuk agar Branch Academy bisa menyimpan hasil latihan di akunmu.'
            : 'Selesaikan verifikasi agar progres bisa disimpan di akunmu.'}
        </p>
        <div className="button-row">
          <a
            className="button primary"
            href={verified ? login : withReturn('/verifikasi-email', destination)}
          >
            {verified ? 'Masuk' : 'Cek verifikasi'} <ArrowRight size={17} />
          </a>
          <a className="button secondary" href="/">
            Kembali ke beranda
          </a>
        </div>
      </div>
    </main>
  );
}

function App() {
  const path = location.pathname.replace(/\/$/, '') || '/';
  const [catalog, setCatalog] = useState(null);
  const [config, setConfig] = useState(null);
  const [session, setSession] = useState(null);
  const [authClient, setAuthClient] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [progress, setProgress] = useState(blank);
  const [account, setAccount] = useState(null);
  const [fault, setFault] = useState('');
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    let firstFrame, secondFrame;
    const reset = () => setNavigating(false);
    const navigate = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self'))
        return;
      const destination = new URL(link.href, location.href);
      if (
        destination.origin !== location.origin ||
        (destination.pathname === location.pathname && destination.search === location.search)
      )
        return;
      event.preventDefault();
      setNavigating(true);
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => location.assign(destination.href));
      });
    };
    document.addEventListener('click', navigate);
    window.addEventListener('pageshow', reset);
    return () => {
      document.removeEventListener('click', navigate);
      window.removeEventListener('pageshow', reset);
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, []);

  const verifyPath = path === '/verifikasi' || path.startsWith('/verifikasi/');
  const publicPage = publicPaths.includes(path) || verifyPath;
  const moved = movedPaths[path];
  const refresh = async (token, isCurrent = () => true) => {
    const nextAccount = await api('/account', token);
    const nextProgress = await api('/progress', token);
    if (isCurrent()) {
      setAccount(nextAccount);
      setProgress(nextProgress);
    }
  };
  useEffect(() => {
    api('/catalog')
      .then(setCatalog)
      .catch((error) => setFault(error.message));
    api('/config')
      .then(setConfig)
      .catch((error) => setFault(error.message));
  }, []);
  useEffect(() => {
    if (!config) return;
    if (config.mode === 'local') {
      if (publicPage) {
        setAuthReady(true);
        return;
      }
      refresh()
        .catch((error) => setFault(error.message))
        .finally(() => setAuthReady(true));
      return;
    }
    let cleanup;
    let disposed = false;
    let authRevision = 0;
    Promise.all([import('@firebase/app'), import('@firebase/auth')])
      .then(([sdk, firebaseAuth]) => {
        if (disposed) return;
        const auth = firebaseAuth.getAuth(sdk.initializeApp(config.firebase));
        auth.languageCode = 'id';
        setAuthClient({ auth, ...firebaseAuth });
        cleanup = firebaseAuth.onAuthStateChanged(auth, async (user) => {
          const revision = ++authRevision;
          const isCurrent = () => !disposed && revision === authRevision;
          setAuthReady(false);
          setSession(user);
          setAccount(null);
          setProgress(blank);
          try {
            if (user?.emailVerified && !publicPage)
              await refresh(await user.getIdToken(), isCurrent);
          } catch (error) {
            if (isCurrent()) setFault(error.message);
          } finally {
            if (isCurrent()) setAuthReady(true);
          }
        });
      })
      .catch(() => {
        setFault('Layanan akun belum tersedia.');
        setAuthReady(true);
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [config]);

  useEffect(() => {
    if (moved) location.replace(moved);
  }, [moved]);
  const cloud = config?.mode === 'firebase';
  const signed = Boolean(authReady && config && (!cloud || session?.emailVerified));
  const redirect = accessRedirect({
    ready: authReady && Boolean(config),
    cloud,
    signed,
    session,
    publicPage,
    onboarded: account?.profile.onboarded,
    path,
    hash: location.hash,
  });
  useEffect(() => {
    if (redirect) location.replace(redirect);
  }, [redirect]);
  const beginSignIn = () => {
    location.href = withReturn('/masuk', path + location.hash);
  };
  const afterAuth = async (user) => {
    if (!user.emailVerified) {
      location.href = withReturn('/verifikasi-email', returnPath(location.search));
      return;
    }
    const current = await api('/account', await user.getIdToken());
    location.href = postLoginDestination(current.profile, location.search);
  };
  const enterLocal = async () => {
    const { profile } = await api('/account');
    location.href = postLoginDestination(profile, location.search);
  };
  useEffect(() => {
    if (authReady && session?.emailVerified && ['/masuk', '/daftar'].includes(path)) {
      afterAuth(session).catch((error) => setFault(error.message));
    }
  }, [authReady, session, path]);
  const signOut = async () => {
    try {
      await authClient.signOut(authClient.auth);
      location.href = '/';
    } catch {
      setFault('Keluar belum berhasil. Coba lagi.');
    }
  };
  const request = async (endpoint, data, key, responseType) =>
    api(endpoint, await session?.getIdToken(), data, key, responseType);
  const refreshAccount = async () => refresh(await session?.getIdToken());
  const change = async (endpoint, data) => {
    const next = await request(endpoint, data);
    setAccount(next);
    return next;
  };
  const download = async () => {
    const blob = await request('/account/certificate/pdf', undefined, undefined, 'blob');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Branch-Academy-' + account.certificate.code + '.pdf';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const submit = async (target, payload, phase = 'complete') => {
    if (!authReady) throw new Error('Progres sedang dimuat. Coba lagi sebentar.');
    const params = new URLSearchParams();
    if (!signed) {
      beginSignIn();
      throw new Error('Masuk untuk melanjutkan belajar.');
    }
    if (phase !== 'complete') params.set('phase', phase);
    const result = await request(
      '/attempts/' + target + (params.size ? '?' + params : ''),
      payload,
    );
    if (result.progress) {
      setProgress(result.progress);
      if (target.startsWith('MC') && result.passed) setAccount(await request('/account'));
    }
    return result;
  };

  const labId = path.match(/^\/lab\/([A-Z0-9]+)$/)?.[1];
  const courseId = path.match(/^\/kelas\/([A-Z0-9]+)$/)?.[1];
  const course = catalog?.courses.find((item) => item.id === courseId);
  const lesson = [...(catalog?.lessons ?? []), ...(catalog?.missions ?? [])].find(
    (item) => item.id === labId,
  );
  let page;
  if (fault) page = <ErrorPage fault={fault} />;
  else if (moved) page = <Loading />;
  else if (path === '/')
    page = (
      <Landing
        {...{ catalog, progress, config, authClient, afterAuth, enterLocal }}
        signed={Boolean(session?.emailVerified)}
      />
    );
  else if (informationPaths.includes(path)) page = <InformationPage path={path} />;
  else if (verifyPath)
    page = <VerifyPage code={path.split('/')[2] ?? ''} request={(endpoint) => api(endpoint)} />;
  else if (!config || !catalog || !authReady) page = <Loading />;
  else if (redirect) page = <Loading />;
  else if (authPaths.includes(path))
    page = (
      <AuthPage
        {...{ path, config, authClient, session, afterAuth, enterLocal }}
        recheck={(user) => user.getIdToken(true)}
      />
    );
  else if (!signed) page = <Locked verified={!session} path={path} />;
  else if (path === '/dashboard') page = <Dashboard {...{ catalog, progress, account }} />;
  else if (path === '/belajar') page = <Paths {...{ catalog, progress }} />;
  else if (path === '/visualisasi-git') page = <GitVisualizer />;
  else if (path === '/mulai') page = <Onboarding {...{ account, change }} />;
  else if (path === '/badge') page = <Badges {...{ catalog, progress }} />;
  else if (path === '/misi-akhir')
    page = <FinalPage {...{ account, progress, change }} refresh={refreshAccount} />;
  else if (path === '/sertifikat')
    page = <CertificatePage {...{ account, change, download }} refresh={refreshAccount} />;
  else if (path === '/reviewer')
    page = <ReviewerPage {...{ account, request }} localReview={config.localReview} />;
  else if (path === '/profil')
    page = (
      <ProfilePage
        {...{ account, change }}
        sendReset={
          cloud && authClient
            ? (email) => authClient.sendPasswordResetEmail(authClient.auth, email)
            : null
        }
      />
    );
  else if (course) page = <CoursePage {...{ course, catalog, progress }} />;
  else if (lesson)
    page = (
      <Suspense fallback={<Loading text="Memuat workspace…" />}>
        <Workspace
          key={labId + ':' + (account?.reviewCode ?? 'guest')}
          {...{ lesson, catalog, progress, signed, beginSignIn, submit, request }}
          experience={account?.profile.experience}
          powershell={config.powershell}
          storageScope={account?.reviewCode ?? 'guest'}
        />
      </Suspense>
    );
  else page = <ErrorPage fault="Halaman ini tidak ditemukan." />;

  const focusedLesson = Boolean(lesson && signed && !redirect && !fault);
  const appShell = !publicPage && signed && !focusedLesson && path !== '/mulai';
  if (navigating || (!fault && (!config || !catalog || !authReady || moved || redirect)))
    return (
      <Loading
        text={navigating ? 'Menyiapkan halaman berikutnya…' : 'Menyiapkan ruang belajarmu…'}
      />
    );
  return (
    <>
      <a className="skip" href="#main">
        Lompat ke konten
      </a>
      {focusedLesson || (path === '/mulai' && signed) ? (
        page
      ) : appShell ? (
        <Shell
          {...{ path, account }}
          localReview={config.localReview}
          signOut={cloud ? signOut : null}
        >
          {page}
        </Shell>
      ) : (
        <>
          <PublicNav signed={Boolean(session?.emailVerified)} />
          {page}
          <PublicFooter />
        </>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <AppBoundary>
    <Suspense fallback={<Loading text="Menyiapkan halaman…" />}>
      <App />
    </Suspense>
  </AppBoundary>,
);
