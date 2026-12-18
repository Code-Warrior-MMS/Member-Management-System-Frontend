import React, { createContext, useContext, useEffect, useState } from 'react';

export type UserRole = 'MEMBER' | 'ADMIN_APPROVER' | 'FINANCE_OFFICER';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  apiBaseUrl: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const API_BASE_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:3001';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('cw_token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('cw_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token && user) {
      localStorage.setItem('cw_token', token);
      localStorage.setItem('cw_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cw_token');
      localStorage.removeItem('cw_user');
    }
  }, [token, user]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    fetch(`${API_BASE_URL}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!cancelled && res.status === 401) {
          setToken(null);
          setUser(null);
        }
      })
      .catch(() => {
        // Keep session state if backend is temporarily unreachable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
      throw new Error(msg || 'Login failed');
    }
    setToken(data.accessToken);
    setUser(data.user);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, apiBaseUrl: API_BASE_URL }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
