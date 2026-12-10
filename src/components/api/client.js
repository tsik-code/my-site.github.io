const DEFAULT_TIMEOUT = 10000;

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null, url = '' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
    this.url = url;
  }
}

const isEmptyEnv = (value) => value === undefined || value === null || value === '';

export async function apiRequest(path, { method = 'GET', body, signal, timeout = DEFAULT_TIMEOUT, headers = {} } = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const abortExternal = () => controller.abort();
  if (signal) signal.addEventListener('abort', abortExternal, { once: true });

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(isEmptyEnv(body) ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: isEmptyEnv(body) ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    if (!response.ok) {
      const detail = payload?.detail ?? payload?.message ?? `Ошибка ${response.status}`;
      throw new ApiError(
        typeof detail === 'string' ? detail : 'Сервер вернул ошибку',
        { status: response.status, payload, url },
      );
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'AbortError') {
      throw new ApiError('Сервер не ответил вовремя. Попробуйте ещё раз.', { url });
    }
    throw new ApiError(
      'Нет связи с сервером. Проверьте, что API запущен и разрешает запросы с этого адреса.',
      { url },
    );
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', abortExternal);
  }
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  del: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};
