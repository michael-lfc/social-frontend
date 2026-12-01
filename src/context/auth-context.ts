import { createContext } from 'react';
import type { LoginInput, RegisterInput } from '../api/auth';
import type { SelfUser } from '../types/api';

export interface AuthContextValue {
  user: SelfUser | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: SelfUser) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);