import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchMe,
  loginRequest,
  logoutRequest,
  registerRequest,
  type LoginInput,
  type RegisterInput,
} from '../api/auth';
import { clearTokens, getTokens, saveTokens } from '../api/tokens';
import type { SelfUser } from '../types/api';
import { AuthContext, type AuthContextValue } from './auth-context';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SelfUser | null>(null);

  // If a token is saved, we start in "loading" until we know who the user is
  const [isLoading, setIsLoading] = useState(() => getTokens() !== null);

  // On page load: use the saved token to restore the session
  useEffect(() => {
    const restoreSession = async () => {
      if (!getTokens()) {
        return;
      }

      try {
        const me = await fetchMe();
        setUser(me);
      } catch {
        clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // The API client fires this event when a token refresh fails
  useEffect(() => {
    const handleForcedLogout = () => setUser(null);

    window.addEventListener('auth:logout', handleForcedLogout);
    return () => window.removeEventListener('auth:logout', handleForcedLogout);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const data = await loginRequest(input);
    saveTokens(data.tokens);
    setUser(data.user);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const data = await registerRequest(input);
    saveTokens(data.tokens);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // The token may already be expired. We log out locally either way.
    }
    clearTokens();
    setUser(null);
  }, []);

  // Called after the user edits their profile or photo, so the navbar updates too
  const updateUser = useCallback((updated: SelfUser) => {
    setUser(updated);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, login, register, logout, updateUser }),
    [user, isLoading, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}