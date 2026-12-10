import { api } from './client';

export const authApi = {
  async login({ login, password }) {
    return api.post('/auth/login', { login, password });
  },

  async me(token) {
    return api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
  },
};

export function attachAuth(token, options = {}) {
  return {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  };
}
