import { useState } from 'react';
import { useAuth } from '../../../context/authStore';
import { useRoute } from '../router/routeStore.js';
import { Link } from '../router/router.jsx';
import { DEMO_ADMIN } from '../../api/session';

export default function LoginPage() {
  const { isAuthenticated, loginUser } = useAuth();
  const { navigate, path } = useRoute();
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle');

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;
    if (!form.login.trim() || !form.password) {
      setError('Введите логин и пароль');
      return;
    }
    setStatus('sending');
    try {
      const result = await loginUser({ login: form.login.trim(), password: form.password });
      if (result.mode === 'demo') {
        setError('');
      }
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Не удалось войти');
      setStatus('idle');
    }
  };

  if (isAuthenticated && path !== '/admin') {
    return (
      <section className="auth-page">
        <div className="auth-card">
          <h1>Вы уже вошли</h1>
          <p className="muted">Откройте панель управления или выйдите из аккаунта.</p>
          <div className="auth-actions">
            <Link className="button" to="/admin">Панель управления</Link>
            <Link to="/">← В меню</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">АДМИНИСТРАТОР</p>
        <h1>Вход</h1>
        <p className="muted auth-lead">
          Доступ к управлению точками, меню и пользователями.
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label>
            Логин
            <input
              type="text"
              value={form.login}
              onChange={update('login')}
              aria-invalid={Boolean(error)}
              autoComplete="username"
              placeholder="admin"
            />
          </label>
          <label>
            Пароль
            <input
              type="password"
              value={form.password}
              onChange={update('password')}
              aria-invalid={Boolean(error)}
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </label>

          {error && <p className="form-message error" role="alert">{error}</p>}

          <button type="submit" className="submit-button" disabled={status === 'sending'}>
            {status === 'sending' ? 'Проверяем…' : 'Войти'}
          </button>
        </form>

        <p className="api-hint">
          Демо-доступ без сервера: <code>{DEMO_ADMIN.login}</code> / <code>{DEMO_ADMIN.password}</code>.
          С запущенным FastAPI используется токен с сервера (роль только <code>admin</code>).
        </p>
        <Link className="back-link" to="/">← Вернуться в меню</Link>
      </div>
    </section>
  );
}
