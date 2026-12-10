const TOKEN_KEY = 'boddryzernyshko.admin.token';

function readToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function saveToken(token) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // хранилище может быть недоступно — сессия сохранится до перезагрузки
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function createSessionState() {
  return {
    token: readToken(),
    login: '',
    role: '',
  };
}

export const DEMO_ADMIN = { login: 'admin', password: 'admin123', role: 'admin' };

export default { saveToken, clearToken, readToken };
