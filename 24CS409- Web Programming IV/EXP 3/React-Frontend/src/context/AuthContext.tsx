import { useContext, createContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { ApiError, authApi, clearToken, getToken, setToken } from '@/lib/api';
import type { Profile } from '@/lib/types';

interface AuthContextValue {
  user: Profile | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: { full_name: string; email: string; city: string; password: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    let active = true;
    authApi.me()
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          setProfile(currentUser);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) {
          clearToken();
          return;
        }
        console.error('Could not restore the signed-in user:', error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    clearToken();
    setUser(null);
    setProfile(null);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authApi.login({ email, password });
    setToken(result.token);
    setUser(result.user);
    setProfile(result.user);
  }, []);

  const signUp = useCallback(async (data: { full_name: string; email: string; city: string; password: string }) => {
    const result = await authApi.register(data);
    setToken(result.token);
    setUser(result.user);
    setProfile(result.user);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!getToken()) return;
    const result = await authApi.me();
    setUser(result.user);
    setProfile(result.user);
  }, []);

  const value: AuthContextValue = {
    user,
    profile,
    loading,
    isAdmin: profile?.is_admin ?? false,
    signOut,
    signIn,
    signUp,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
