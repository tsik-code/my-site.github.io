import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/authStore';
import { createAdminApi } from '../../api/admin';
import LocationsTab from './tabs/LocationsTab';
import MenuTab from './tabs/MenuTab';
import UsersTab from './tabs/UsersTab';
import './admin.css';

const TABS = [
  { id: 'locations', label: 'Места' },
  { id: 'menu', label: 'Меню' },
  { id: 'users', label: 'Пользователи' },
];

export default function AdminPage() {
  const { token, login, isDemo, logout } = useAuth();
  const [tab, setTab] = useState('locations');
  const [data, setData] = useState({ locations: [], menu: [], users: [] });
  const [sources, setSources] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const adminApi = useMemo(() => createAdminApi(token), [token]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [loc, menu, users] = await Promise.all([
        adminApi.locations(),
        adminApi.menu(),
        adminApi.users(),
      ]);
      setData({ locations: loc.data, menu: menu.data, users: users.data });
      setSources({ locations: loc.source, menu: menu.source, users: users.source });
    } catch (err) {
      setError(err?.message || 'Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  }, [adminApi]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminApi.locations(), adminApi.menu(), adminApi.users()])
      .then(([loc, menu, users]) => {
        if (cancelled) return;
        setData({ locations: loc.data, menu: menu.data, users: users.data });
        setSources({ locations: loc.source, menu: menu.source, users: users.source });
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Не удалось загрузить данные');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [adminApi]);

  const patch = (key, updater) => setData((prev) => ({ ...prev, [key]: updater(prev[key]) }));

  return (
    <section className="admin-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">ПАНЕЛЬ УПРАВЛЕНИЯ</p>
          <h1>Данные кофейни</h1>
          <p className="muted admin-sub">
            Администратор <strong>{login || 'admin'}</strong>
            {isDemo && ' · демо-режим без сервера (изменения только в этой сессии)'}
          </p>
        </div>
        <button type="button" className="ghost-button" onClick={logout}>Выйти</button>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Разделы управления">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'admin-tab active' : 'admin-tab'}
            onClick={() => setTab(item.id)}
          >
            {item.label}
            <span className="admin-tab-count">
              {data[item.id].length}
            </span>
          </button>
        ))}
        <button type="button" className="admin-refresh" onClick={reload} disabled={loading}>
          {loading ? 'Загрузка…' : 'Обновить'}
        </button>
      </div>

      {error && <p className="api-warning" role="alert">{error}</p>}

      {tab === 'locations' && (
        <LocationsTab
          api={adminApi}
          items={data.locations}
          source={sources.locations}
          onChange={(updater) => patch('locations', updater)}
        />
      )}
      {tab === 'menu' && (
        <MenuTab
          api={adminApi}
          items={data.menu}
          source={sources.menu}
          onChange={(updater) => patch('menu', updater)}
        />
      )}
      {tab === 'users' && (
        <UsersTab
          api={adminApi}
          items={data.users}
          source={sources.users}
          onChange={(updater) => patch('users', updater)}
        />
      )}

      {isDemo && (
        <p className="admin-note">
          FastAPI недоступен или не авторизован — панель работает на демо-данных.
          С настоящим сервером изменения сохраняются через <code>/admin/*</code>.
        </p>
      )}
    </section>
  );
}
