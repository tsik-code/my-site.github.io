import { useState } from 'react';

const EMPTY = {
  id: '',
  name: '',
  address: '',
  district: '',
  lat: '',
  lng: '',
  phone: '',
  hours: '',
};

function toForm(item) {
  return {
    id: item.id ?? '',
    name: item.name ?? '',
    address: item.address ?? '',
    district: item.district ?? '',
    lat: item.lat ?? '',
    lng: item.lng ?? '',
    phone: item.phone ?? '',
    hours: item.hours ?? '',
  };
}

export default function LocationsTab({ api, items, source, onChange }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const reset = () => {
    setForm(EMPTY);
    setError('');
  };

  const startEdit = (item) => setForm(toForm(item));

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (form.name.trim().length < 2 || form.address.trim().length < 3) {
      setError('Укажите название и адрес точки');
      return;
    }
    const lat = Number(form.lat);
    const lng = Number(form.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setError('Координаты: широта от -90 до 90, долгота от -180 до 180');
      return;
    }

    setSaving(true);
    const payload = { ...form, lat, lng, features: [] };
    const saved = form.id ? null : { ...payload, id: `local-${Date.now()}` };
    const result = await api.saveLocation(payload);
    const item = result.data && result.data.id ? result.data : saved;

    if (item) {
      onChange((prev) => (form.id
        ? prev.map((entry) => (entry.id === form.id ? { ...entry, ...payload, lat, lng } : entry))
        : [...prev, { ...item, lat, lng, features: [] }]));
      reset();
    } else {
      setError('Сервер не подтвердил сохранение');
    }
    setSaving(false);
  };

  const remove = async (item) => {
    const no = window.confirm(`Удалить точку «${item.name}»?`);
    if (!no) return;
    await api.deleteLocation(item.id);
    onChange((prev) => prev.filter((entry) => entry.id !== item.id));
    if (form.id === item.id) reset();
  };

  return (
    <div className="admin-grid">
      <div className="admin-card">
        <div className="admin-card-head">
          <h2>Точки</h2>
          <span className={source === 'api' ? 'source-badge' : 'source-badge demo'}>
            {source === 'api' ? 'данные с сервера' : 'демо'}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="muted">Точек пока нет.</p>
        ) : (
          <ul className="admin-list">
            {items.map((item) => (
              <li key={item.id} className={form.id === item.id ? 'admin-row active' : 'admin-row'}>
                <div className="admin-row-main">
                  <strong>{item.name}</strong>
                  <span className="muted">{item.address}</span>
                  <span className="muted small">
                    {item.hours} · {item.district || 'район не указан'}
                  </span>
                </div>
                <div className="admin-row-actions">
                  <button type="button" className="ghost-button small" onClick={() => startEdit(item)}>Изменить</button>
                  <button type="button" className="danger-button small" onClick={() => remove(item)}>Удалить</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form className="admin-card admin-form" onSubmit={save}>
        <h2>{form.id ? 'Изменить точку' : 'Новая точка'}</h2>
        <label>Название
          <input type="text" value={form.name} onChange={update('name')} placeholder="Бодрый зёрнышко · Центр" />
        </label>
        <label>Адрес
          <input type="text" value={form.address} onChange={update('address')} placeholder="ул. Ленина, 24" />
        </label>
        <label>Район
          <input type="text" value={form.district} onChange={update('district')} placeholder="Центральный район" />
        </label>
        <div className="admin-row-fields">
          <label>Широта
            <input type="text" inputMode="decimal" value={form.lat} onChange={update('lat')} placeholder="56.8348" />
          </label>
          <label>Долгота
            <input type="text" inputMode="decimal" value={form.lng} onChange={update('lng')} placeholder="60.5975" />
          </label>
        </div>
        <div className="admin-row-fields">
          <label>Телефон
            <input type="tel" value={form.phone} onChange={update('phone')} placeholder="+7 343 200-10-01" />
          </label>
          <label>Часы
            <input type="text" value={form.hours} onChange={update('hours')} placeholder="8:00 – 20:00" />
          </label>
        </div>

        {error && <p className="form-message error" role="alert">{error}</p>}

        <div className="admin-form-actions">
          <button type="submit" className="submit-button" disabled={saving}>
            {saving ? 'Сохраняем…' : form.id ? 'Сохранить' : 'Добавить точку'}
          </button>
          {form.id && <button type="button" className="ghost-button" onClick={reset}>Отмена</button>}
        </div>
      </form>
    </div>
  );
}
