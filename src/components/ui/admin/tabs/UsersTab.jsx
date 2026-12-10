import { useMemo, useState } from 'react';

const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'blocked', label: 'Заблокированные' },
];

export default function UsersTab({ api, items, source, onChange }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((user) => {
      if (filter === 'blocked' && !user.blocked) return false;
      if (filter === 'active' && user.blocked) return false;
      if (!needle) return true;
      return `${user.name} ${user.email} ${user.phone}`.toLowerCase().includes(needle);
    });
  }, [items, query, filter]);

  const blockedCount = items.filter((user) => user.blocked).length;

  const setBlocked = async (user, blocked) => {
    if (busyId) return;
    if (blocked && !window.confirm(`Заблокировать пользователя «${user.name}»?`)) return;
    setBusyId(user.id);
    setError('');
    try {
      await api.setBlocked(user.id, blocked);
      onChange((prev) => prev.map((entry) => (entry.id === user.id ? { ...entry, blocked } : entry)));
    } catch (err) {
      setError(err?.message || 'Не удалось изменить статус');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <h2>Пользователи</h2>
        <span className={source === 'api' ? 'source-badge' : 'source-badge demo'}>
          {source === 'api' ? 'данные с сервера' : 'демо'}
        </span>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск по имени, почте или телефону"
          aria-label="Поиск пользователей"
        />
        <div className="admin-chips" role="group" aria-label="Фильтр пользователей">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? 'chip-button active' : 'chip-button'}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
              {item.id === 'blocked' && blockedCount > 0 && <span className="admin-tab-count">{blockedCount}</span>}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="form-message error" role="alert">{error}</p>}

      {visible.length === 0 ? (
        <p className="muted">Никого не найдено.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Пользователь</th>
              <th>Телефон</th>
              <th>Роль</th>
              <th>Заказы</th>
              <th>Статус</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.map((user) => (
              <tr key={user.id} className={user.blocked ? 'blocked' : undefined}>
                <td>
                  <strong>{user.name}</strong>
                  <div className="muted small">{user.email}</div>
                </td>
                <td className="nowrap">{user.phone || '—'}</td>
                <td>{user.role === 'admin' ? 'админ' : user.role === 'manager' ? 'менеджер' : 'клиент'}</td>
                <td>{user.orders}</td>
                <td>
                  <span className={user.blocked ? 'status-pill danger' : 'status-pill ok'}>
                    {user.blocked ? 'заблокирован' : 'активен'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className={user.blocked ? 'ghost-button small' : 'danger-button small'}
                    disabled={busyId === user.id}
                    onClick={() => setBlocked(user, !user.blocked)}
                  >
                    {busyId === user.id ? '…' : user.blocked ? 'Разблокировать' : 'Заблокировать'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
