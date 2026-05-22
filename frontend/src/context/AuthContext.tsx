import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../utils/api';

type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  publicKey?: string;
  isEmailVerified?: boolean;
};

type AuthSession = {
  user: AuthUser;
  token: string;
  expiresAt: string;
  rememberMe: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_KEY = 'audsie-auth-session';

function isSessionExpired(expiresAt: string) {
  return new Date(expiresAt).getTime() <= Date.now();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const candidate = JSON.parse(saved) as AuthSession;
        if (candidate && candidate.token && !isSessionExpired(candidate.expiresAt)) {
          setSession(candidate);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (error) {
        console.warn('Failed to parse saved auth session', error);
      }
    }
    setLoading(false);
  }, []);

  const persistSession = (nextSession: AuthSession) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const login = async (email: string, password: string, rememberMe = false) => {
    setLoading(true);
    try {
      const response = await apiRequest<{
        token: string;
        expiresAt: string;
        user: AuthUser;
      }>('/api/auth/login', {
        method: 'POST',
        body: { email, password, rememberMe },
      });

      persistSession({
        user: response.user,
        token: response.token,
        expiresAt: response.expiresAt,
        rememberMe,
      });
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, displayName: string) => {
    setLoading(true);
    try {
      const response = await apiRequest<{
        token: string;
        expiresAt: string;
        user: AuthUser;
      }>('/api/auth/register', {
        method: 'POST',
        body: { email, password, displayName },
      });

      persistSession({
        user: response.user,
        token: response.token,
        expiresAt: response.expiresAt,
        rememberMe: false,
      });
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (session?.token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.token}`,
          },
        });
      }
    } finally {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      loading,
      login,
      logout,
      register,
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
