const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const KEY = 'pv_token';

export const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
export const setToken = (t) => {
  try {
    t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('Cannot reach the server. It may be waking up — try again in a few seconds.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || `Request failed (${res.status})`, res.status);
  return data;
}

export const api = {
  health: () => request('/api/health'),
  login: (password) => request('/api/login', { method: 'POST', body: { password } }),

  getPages: () => request('/api/pages'),
  createPage: (p) => request('/api/pages', { method: 'POST', body: p }),
  updatePage: (id, p) => request(`/api/pages/${id}`, { method: 'PUT', body: p }),
  deletePage: (id) => request(`/api/pages/${id}`, { method: 'DELETE' }),

  getVideos: () => request('/api/videos'),
  createVideo: (v) => request('/api/videos', { method: 'POST', body: v }),
  updateVideo: (id, v) => request(`/api/videos/${id}`, { method: 'PUT', body: v }),
  deleteVideo: (id) => request(`/api/videos/${id}`, { method: 'DELETE' }),
};
