import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { Tokens } from '../types/api';
import { clearTokens, getTokens, saveTokens } from './tokens';

const LOCAL_API_URL = 'http://localhost:3000/api/v1';
const DEPLOYED_API_URL = 'https://social-backend-gray.vercel.app/api/v1';

const configuredUrl: string | undefined = import.meta.env.VITE_API_URL;

function isLocalAddress(url: string): boolean {
  return /localhost|127\.0\.0\.1/.test(url);
}

// While developing: VITE_API_URL if set, otherwise the local backend.
// In a production build: a local address is never used, so the live site
// always talks to the deployed backend.
export const API_URL: string = import.meta.env.PROD
  ? configuredUrl && !isLocalAddress(configuredUrl)
    ? configuredUrl
    : DEPLOYED_API_URL
  : (configuredUrl ?? LOCAL_API_URL);

export const api = axios.create({ baseURL: API_URL });

// 1. Attach the access token to every request
api.interceptors.request.use((config) => {
  const tokens = getTokens();
  if (tokens) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

// 2. If the access token expired, swap the refresh token for a new pair,
//    then retry the request that failed. Several failing requests at once
//    share one refresh call.
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const tokens = getTokens();
  if (!tokens) throw new Error('No refresh token');

  // Plain axios (not `api`), so this call skips the interceptors
  const { data } = await axios.post<Tokens>(`${API_URL}/auth/refresh`, {
    refreshToken: tokens.refreshToken,
  });

  saveTokens(data);
  return data.accessToken;
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined;
    const isAuthCall = original?.url?.startsWith('/auth/');

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthCall
    ) {
      original._retry = true;

      try {
        refreshPromise ??= refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
        const newAccessToken = await refreshPromise;

        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(original);
      } catch {
        // Refresh failed: the session is over. The AuthProvider listens for this.
        clearTokens();
        window.dispatchEvent(new Event('auth:logout'));
      }
    }

    return Promise.reject(error);
  },
);
