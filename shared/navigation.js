const authPaths = ['/masuk', '/daftar', '/lupa-sandi', '/verifikasi-email', '/mulai'];

export function returnPath(search = '', fallback = '/dashboard') {
  const next = new URLSearchParams(search).get('lanjut');
  // Allow only internal application paths and known lesson-stage anchors.
  if (
    !next ||
    !/^\/[a-z0-9][a-z0-9/-]*(?:#(?:materi|cek-pemahaman|praktik))?$/i.test(next) ||
    authPaths.includes(next.split('#')[0])
  )
    return fallback;
  return next;
}

export const withReturn = (path, destination) =>
  path + '?lanjut=' + encodeURIComponent(destination);

export const learningEntry = (signed, destination = '/dashboard') =>
  signed ? destination : withReturn('/masuk', destination);
export const postLoginDestination = (profile, search = '') =>
  profile.onboarded ? returnPath(search) : '/mulai';

export function accessRedirect({
  ready,
  cloud,
  signed,
  session,
  publicPage,
  onboarded,
  path,
  hash = '',
}) {
  if (!ready || publicPage) return null;
  if (cloud && !signed) return withReturn(session ? '/verifikasi-email' : '/masuk', path + hash);
  if (signed && onboarded === false && path !== '/mulai') return '/mulai';
  return null;
}
