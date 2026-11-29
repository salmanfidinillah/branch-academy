import React, { Component } from 'react';

export function Loading({ text = 'Memuat ruang belajar…' }) {
  return (
    <main id="main" className="route-loading" aria-busy="true">
      <div className="loading-content" role="status" aria-live="polite">
        <div className="loading-emblem">
          <span className="loading-ring" />
          <img src="/mark.svg" alt="" width="52" height="52" />
        </div>
        <strong>Branch Academy</strong>
        <p>{text}</p>
        <div className="loading-track" aria-hidden="true">
          <span />
        </div>
      </div>
    </main>
  );
}

export function ErrorPage({ fault }) {
  return (
    <main id="main" className="content-page">
      <div className="neo-card panel tone-peach">
        <h1>Halaman belum bisa dimuat</h1>
        <p>{fault}</p>
        <div className="button-row">
          <button className="button primary" onClick={() => location.reload()}>
            Coba lagi
          </button>
          <a className="button secondary" href="/">
            Kembali ke beranda
          </a>
        </div>
      </div>
    </main>
  );
}

export class AppBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error('Branch Academy:', error);
  }
  render() {
    return this.state.failed ? (
      <ErrorPage fault="Terjadi kendala saat menampilkan halaman. Muat ulang untuk melanjutkan. Progres yang sudah lulus tetap tersimpan." />
    ) : (
      this.props.children
    );
  }
}
