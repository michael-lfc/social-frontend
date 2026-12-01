import type { Tokens } from '../types/api';

const KEY = 'social_tokens';

export function getTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Tokens) : null;
  } catch {
    return null;
  }
}

export function saveTokens(tokens: Tokens): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(tokens));
  } catch {
    // storage unavailable: the user will simply need to log in again
  }
}

export function clearTokens(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
