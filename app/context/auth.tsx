'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@/app/data/games';

interface AuthContextShape {
  user: User | null;
  login: (u: User | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextShape>({
  user: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('av_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('av_user');
      }
    }
  }, []);

  const login = (u: User | null) => {
    if (u) {
      localStorage.setItem('av_user', JSON.stringify(u));
      setUser(u);
    } else {
      setUser(null);
    }
  };

  const logout = () => {
    localStorage.removeItem('av_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
