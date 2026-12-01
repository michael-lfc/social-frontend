import type { AuthResponse, SelfUser } from '../types/api';
import { api } from './client';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
}

export async function loginRequest(input: LoginInput): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', input);
  return data;
}

export async function registerRequest(
  input: RegisterInput,
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', input);
  return data;
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}

// "Who am I?" - used to restore the session when the page reloads
export async function fetchMe(): Promise<SelfUser> {
  const { data } = await api.get<SelfUser>('/users/me');
  return data;
}
