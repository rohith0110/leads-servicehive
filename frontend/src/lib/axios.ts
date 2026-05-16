import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from '@/types';

const TOKEN_KEY = 'gigflow_token';

export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

/**
 * Base URL resolution:
 * - VITE_API_URL when provided (production / Docker).
 * - Otherwise "/api/v1" which Vite proxies to the backend in dev.
 */
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/v1`
  : '/api/v1';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Normalizes any axios error into a readable message. */
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<ApiErrorBody>;
    if (err.response?.data?.errors) {
      const first = Object.values(err.response.data.errors)[0];
      if (first?.[0]) return first[0];
    }
    return err.response?.data?.message ?? err.message ?? 'Something went wrong';
  }
  return error instanceof Error ? error.message : 'Unexpected error';
}

/** Field-level validation errors keyed by field name, if present. */
export function getApiFieldErrors(error: unknown): Record<string, string[]> | null {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<ApiErrorBody>;
    return err.response?.data?.errors ?? null;
  }
  return null;
}
