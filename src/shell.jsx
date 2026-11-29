import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GitPullRequest,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Medal,
  Menu,
  UserRound,
  UserRoundCog,
  X,
} from 'lucide-react';
import { Brand } from './landing.jsx';
import { readStored, writeStored } from './storage.js';

const links = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/belajar', 'Belajar', BookOpen],
  ['/visualisasi-git', 'Visualisasi Git', GitBranch],
  ['/badge', 'Badge', Medal],
  ['/misi-akhir', 'Misi Akhir', GitPullRequest],
  ['/sertifikat', 'Sertifikat', Award],
  ['/profil', 'Profil & Akun', UserRound],
];

export function Avatar({ account, size = 'normal' }) {
  const initials = account?.profile?.nickname
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const [failed, setFailed] = useState(false);
  return (
    <span className={'avatar avatar-' + size}>
      {account?.photo && !failed ? (
        <img
          src={account.photo}
          onError={() => setFailed(true)}
          alt=""
          referrerPolicy="no-referrer"
        />
      ) : (
        initials || <UserRound size={size === 'large' ? 34 : 21} />
      )}
    </span>
  );
}

export function Shell({ path, account, localReview, signOut, children }) {
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(() => readStored('ba.sidebar') === 'closed');
  const toggle = useRef(null);
  const closeButton = useRef(null);
  const drawerRef = useRef(null);
  const navigation =
    account?.reviewer || localReview
      ? [...links, ['/reviewer', 'Panel Reviewer', UserRoundCog]]
      : links;
  const active = path.startsWith('/kelas') || path.startsWith('/lab') ? '/belajar' : path;
  const title = path.startsWith('/lab')
    ? 'Ruang Belajar'
    : (navigation.find(([href]) => href === active)?.[1] ?? 'Branch Academy');
  useEffect(() => {
    if (!drawer) return;
    closeButton.current?.focus();
    const dismiss = (event) => {
      if (event.key === 'Escape') {
        setDrawer(false);
        toggle.current?.focus();
      }
      if (event.key === 'Tab') {
        const focusable = [
          ...(drawerRef.current?.querySelectorAll('a[href],button:not([disabled])') ?? []),
        ].filter((element) => element.getClientRects().length);
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [drawer]);
  return (
    <div className={'academy-shell' + (collapsed ? ' collapsed' : '')}>
      <header className="mobile-shell">
        <Brand sidebar />
        <button
          className="button tone-yellow"
          ref={toggle}
          aria-label="Buka navigasi belajar"
          aria-expanded={drawer}
          onClick={() => setDrawer(true)}
        >
          <Menu size={24} />
        </button>
      </header>
      {drawer && (
        <button
          className="drawer-backdrop"
          aria-label="Tutup navigasi"
          tabIndex={-1}
          onClick={() => {
            setDrawer(false);
            toggle.current?.focus();
          }}
        />
      )}
      <aside
        ref={drawerRef}
        className={'sidebar' + (drawer ? ' open' : '')}
        role={drawer ? 'dialog' : undefined}
        aria-modal={drawer ? true : undefined}
        aria-label="Navigasi belajar"
      >
        <div className="sidebar-top">
          <Brand sidebar />
          <button
            className="button sidebar-collapse"
            aria-label={collapsed ? 'Bentangkan sidebar' : 'Ringkas sidebar'}
            onClick={() => {
              setCollapsed(!collapsed);
              writeStored('ba.sidebar', collapsed ? 'open' : 'closed');
            }}
          >
            {collapsed ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}
          </button>
          <button
            className="button drawer-close"
            ref={closeButton}
            aria-label="Tutup navigasi belajar"
            onClick={() => {
              setDrawer(false);
              toggle.current?.focus();
            }}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Menu belajar">
          {navigation.map(([href, label, Icon]) => (
            <a
              key={href}
              href={href}
              className={active === href ? 'active' : ''}
              aria-current={active === href ? 'page' : undefined}
              title={label}
            >
              <Icon size={20} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-end">
          <a className="mini-profile" href="/profil">
            <Avatar account={account} />
            <span>
              <strong>{account?.profile?.nickname || 'Pelajar Branch'}</strong>
              <small>{account?.email || 'Ruang belajarmu'}</small>
            </span>
          </a>
          {signOut && (
            <button className="logout-button" onClick={signOut} title="Keluar">
              <LogOut size={19} />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </aside>
      <div className="shell-body">
        <div className="breadcrumb">{title}</div>
        {children}
      </div>
    </div>
  );
}
