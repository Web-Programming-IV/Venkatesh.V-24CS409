const API_BASE = '/api';
const TOKEN_KEY = 'eventspot_token';

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const body = await response.json().catch(() => null) as { message?: string } | null;
  if (!response.ok) {
    throw new ApiError(body?.message || `Request failed with status ${response.status}`, response.status);
  }
  return body as T;
}

export const authApi = {
  register: (data: { full_name: string; email: string; city: string; password: string }) =>
    apiRequest<{ token: string; user: import('@/lib/types').Profile }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    apiRequest<{ token: string; user: import('@/lib/types').Profile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  me: () => apiRequest<{ user: import('@/lib/types').Profile }>('/auth/me'),
};
