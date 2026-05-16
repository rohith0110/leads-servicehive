import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi, type LoginBody, type RegisterBody } from '@/api/auth.api';
import { tokenStore } from '@/lib/axios';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (body: LoginBody) => Promise<void>;
  register: (body: RegisterBody) => Promise<void>;
  logout: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore the session on first load if a token is present.
  useEffect(() => {
    let active = true;
    const token = tokenStore.get();
    if (!token) {
      setIsLoading(false);
      return;
    }
    authApi
      .me()
      .then((u) => active && setUser(u))
      .catch(() => {
        tokenStore.clear();
      })
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (body: LoginBody): Promise<void> => {
    const { user: u, token } = await authApi.login(body);
    tokenStore.set(token);
    setUser(u);
  }, []);

  const register = useCallback(async (body: RegisterBody): Promise<void> => {
    const { user: u, token } = await authApi.register(body);
    tokenStore.set(token);
    setUser(u);
  }, []);

  const logout = useCallback((): void => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
