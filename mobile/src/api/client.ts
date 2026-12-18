import { PERSONALIZATION } from '../personalization';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';

/** Modo demo (EXPO_PUBLIC_DEMO=true): la app funciona sin backend, con datos de ejemplo locales. */
export const IS_DEMO = process.env.EXPO_PUBLIC_DEMO === 'true';

/** Datos guardados en el dispositivo en vez del backend: la demo o una versión personalizada sin servidor (localOnly). */
export const IS_LOCAL = IS_DEMO || PERSONALIZATION.localOnly;

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Error ${res.status}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}
