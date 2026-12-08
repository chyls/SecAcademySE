import { useCallback, useEffect, useMemo, useState } from 'react';
import { getMeApi, loginApi, registerApi } from '@/infrastructure/api/authApi';
import { AUTH_TOKEN_STORAGE_KEY } from '@/shared/constants/storage';
import type { AuthContextValue, AuthUser } from '@/shared/types/auth';
import { AuthContext } from '@/hooks/useAuth';
import type { ReactNode } from 'react';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(AUTH_TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const nextUser = await getMeApi(token);
      setUser(nextUser);
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout, token]);

  useEffect(() => {
    void Promise.resolve().then(refreshUser);
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string, turnstileToken: string) => {
    const response = await loginApi(email, password, turnstileToken);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, response.token);
  }, []);

  const register = useCallback(async (username: string, email: string, password: string, turnstileToken: string) => {
    const response = await registerApi(username, email, password, turnstileToken);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, response.token);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  }), [isLoading, login, logout, refreshUser, register, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
