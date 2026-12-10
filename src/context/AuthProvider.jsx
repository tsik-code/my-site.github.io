import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../components/api/auth';
import { clearToken, createSessionState, DEMO_ADMIN, saveToken } from '../components/api/session';
import { AuthContext } from './authStore';

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(createSessionState);
  const checking = false;

  useEffect(() => {
    if (!session.token) return undefined;
    let active = true;
    const controller = new AbortController();
    authApi.me(session.token)
      .then((data) => {
        if (!active) return;
        setSession((prev) => ({
          ...prev,
          login: data?.login ?? data?.email ?? prev.login,
          role: data?.role ?? prev.role,
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
      controller.abort();
    };
  }, [session.token]);

  const login = useCallback(async ({ login: name, password }) => {
    try {
      const data = await authApi.login({ login: name, password });
      const token = data?.access_token ?? data?.token;
      if (!token) throw new Error('Сервер не вернул токен');
      if (data.role && data.role !== 'admin') throw new Error('Нет прав администратора');
      saveToken(token);
      setSession({ token, login: data.login ?? name, role: data.role ?? 'admin' });
      return { mode: 'api' };
    } catch (error) {
      if (error.message === 'Нет прав администратора') throw error;
      if (error.status === 401 || error.status === 403) {
        throw new Error('Неверный логин или пароль', { cause: error });
      }
      if (name === DEMO_ADMIN.login && password === DEMO_ADMIN.password) {
        const demoToken = `demo:${Date.now()}`;
        saveToken(demoToken);
        setSession({ token: demoToken, login: name, role: 'admin' });
        return { mode: 'demo' };
      }
      throw new Error('Неверный логин или пароль', { cause: error });
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setSession({ token: '', login: '', role: '' });
  }, []);

  const value = useMemo(() => ({
    isAuthenticated: Boolean(session.token),
    isDemo: session.token.startsWith('demo:'),
    login: session.login,
    token: session.token,
    role: session.role,
    checking,
    loginUser: login,
    logout,
  }), [session, checking, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
