'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { Profile, User } from './types';

interface AuthCtx {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string, portal?: 'public' | 'admin') => Promise<User>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      const r = await api<{ user: User; profile: Profile | null }>('/auth/me');
      setUser(r.user);
      setProfile(r.profile ?? null);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = (email: string, password: string, portal?: 'public' | 'admin') =>
    api<{ token: string; user: User; profile: Profile | null }>('/auth/login', {
      method: 'POST',
      body: { email, password, portal },
    }).then((r) => {
      localStorage.setItem('token', r.token);
      setUser(r.user);
      setProfile(r.profile ?? null);
      return r.user;
    });

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  };

  return (
    <Ctx.Provider value={{ user, profile, loading, login, refreshUser, logout }}>
      {children}
    </Ctx.Provider>
  );
}