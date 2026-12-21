import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setStoredToken } from '../lib/api';
import type { CourseOverview, ProgressSummary, User } from '../types';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  course: CourseOverview | null;
  progress: ProgressSummary | null;
  toastMsg: string | null;
  notify: (msg: string) => void;
  login: (identifier: string, password: string) => Promise<void>;
  register: (payload: {
    username: string;
    email: string;
    fullName: string;
    nickname?: string;
    indexNumber?: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProgress: () => Promise<void>;
  refreshCourse: () => Promise<void>;
}

const Context = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<CourseOverview | null>(null);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3600);
  }, []);

  const refreshCourse = useCallback(async () => {
    const data = await api<CourseOverview>('/api/course/overview');
    setCourse(data);
  }, []);

  const refreshProgress = useCallback(async () => {
    try {
      const data = await api<ProgressSummary>('/api/course/progress');
      setProgress(data);
    } catch {
      setProgress(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [{ user: me }, overview] = await Promise.all([
          api<{ user: User }>('/api/auth/me').catch(() => ({ user: null })),
          api<CourseOverview>('/api/course/overview').catch(() => null),
        ]);
        if (overview) setCourse(overview);
        if (me) {
          setUser(me);
          const p = await api<ProgressSummary>('/api/course/progress').catch(() => null);
          if (p) setProgress(p);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (identifier: string, password: string) => {
    const { user: u, token } = await api<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    setStoredToken(token);
    setUser(u);
    await Promise.all([refreshCourse(), refreshProgress()]);
    notify(`Welcome back, ${u.fullName.split(' ')[0]}`);
  };

  const register = async (payload: {
    username: string;
    email: string;
    fullName: string;
    nickname?: string;
    indexNumber?: string;
    password: string;
  }) => {
    const { user: u, token } = await api<{ user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(token);
    setUser(u);
    await Promise.all([refreshCourse(), refreshProgress()]);
    notify(`Account created. Welcome, ${u.fullName.split(' ')[0]}!`);
  };

  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setStoredToken(null);
    setUser(null);
    setProgress(null);
    notify('Signed out securely');
  };

  return (
    <Context.Provider
      value={{
        user,
        loading,
        course,
        progress,
        toastMsg,
        notify,
        login,
        register,
        logout,
        refreshProgress,
        refreshCourse,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
