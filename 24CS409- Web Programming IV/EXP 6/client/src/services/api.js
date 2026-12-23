const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const TOKEN_KEY = 'eventspot_exp6_token';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch (error) {
    throw new Error('Cannot reach the EventSpot API. Check that the backend is running.', { cause: error });
  }

  let result = null;
  if (response.status !== 204) {
    try {
      result = await response.json();
    } catch (error) {
      if (response.ok) {
        throw new Error('The EventSpot API returned an invalid response.', { cause: error });
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(result?.message || `Request failed with status ${response.status}`, response.status);
  }
  return result;
}

export const api = {
  getEvents: () => request('/events'),
  getEvent: (id) => request(`/events/${encodeURIComponent(id)}`),
  createEvent: (event) => request('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  }),
  updateEvent: (id, event) => request(`/events/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(event),
  }),
  deleteEvent: (id) => request(`/events/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  register: (data) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (data) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  profile: () => request('/auth/profile'),
};
