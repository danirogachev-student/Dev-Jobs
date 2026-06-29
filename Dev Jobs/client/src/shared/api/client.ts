import axios from 'axios';

const TOKEN_KEY = 'devjobs_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Single axios instance for the whole app. Base path is proxied to the API. */
export const api = axios.create({
  baseURL: '/api',
});

// Attach the JWT to every request when present.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Normalizes axios errors into a readable message. */
export function getApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.error || err.message;
  }
  return 'Unexpected error';
}
