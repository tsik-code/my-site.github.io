import { useAuth } from '../../../context/authStore';
import { Link } from '../router/router.jsx';

export default function RequireAdmin({ children }) {
  const { isAuthenticated, checking } = useAuth();

  if (checking) {
    return (
      <section className="admin-gate">
        <p className="muted">Проверяем сессию…</p>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="admin-gate">
        <h1>Нужен вход</h1>
        <p className="muted">Эта страница доступна только администратору.</p>
        <Link className="button" to="/login">Войти</Link>
      </section>
    );
  }

  return children;
}
