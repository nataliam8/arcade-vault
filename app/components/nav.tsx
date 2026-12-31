'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/app/context/auth';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  const go = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  return (
    <>
      <nav className="av-nav">
        <div className="logo" onClick={() => go('/')}>
          <div className="logo-mark"></div>
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </div>

        <div className="links">
          <a
            className={isActive('/') ? 'active' : ''}
            onClick={() => go('/')}
          >
            Inicio
          </a>
          <a
            className={isActive('/games') ? 'active' : ''}
            onClick={() => go('/games')}
          >
            Biblioteca
          </a>
          <a
            className={isActive('/hall-of-fame') ? 'active' : ''}
            onClick={() => go('/hall-of-fame')}
          >
            Salón de la Fama
          </a>
          <a
            className={pathname === '/about' ? 'active' : ''}
            onClick={() => go('/about')}
          >
            Acerca de
          </a>
        </div>

        <div className="spacer"></div>

        <div className="coin-counter">
          <span className="coin"></span>
          <span>CRÉDITOS · 03</span>
        </div>

        {user ? (
          <button className="btn ghost auth-btn" onClick={logout}>
            {user.name} ▾
          </button>
        ) : (
          <button className="btn auth-btn" onClick={() => go('/auth')}>
            Iniciar Sesión
          </button>
        )}

        <button
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
        >
          ≡
        </button>
      </nav>

      <div
        className={'av-mobile-backdrop' + (open ? ' open' : '')}
        onClick={() => setOpen(false)}
      />
      <aside className={'av-mobile-panel' + (open ? ' open' : '')}>
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>
          MENÚ
        </div>
        <a
          className={isActive('/') ? 'active' : ''}
          onClick={() => go('/')}
        >
          Inicio
        </a>
        <a
          className={isActive('/games') ? 'active' : ''}
          onClick={() => go('/games')}
        >
          Biblioteca
        </a>
        <a
          className={isActive('/hall-of-fame') ? 'active' : ''}
          onClick={() => go('/hall-of-fame')}
        >
          Salón de la Fama
        </a>
        <a
          className={pathname === '/about' ? 'active' : ''}
          onClick={() => go('/about')}
        >
          Acerca de
        </a>
        <a
          className={isActive('/auth') ? 'active' : ''}
          onClick={() => go('/auth')}
        >
          {user ? 'Cuenta' : 'Iniciar Sesión'}
        </a>
        <div style={{ flex: 1 }} />
        <div className="pixel" style={{ fontSize: 9, color: 'var(--ink-faint)', letterSpacing: '0.16em' }}>
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
