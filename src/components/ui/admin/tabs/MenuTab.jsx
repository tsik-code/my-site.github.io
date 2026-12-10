import { useState } from 'react';

const EMPTY = { id: '', name: '', description: '', price: '', available: true };

export default function MenuTab({ api, items, source, onChange }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => {
    const target = event.target;
    const value = target.type === 'checkbox' ? target.checked : target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const reset = () => {
    setForm(EMPTY);
    setError('');
  };

  const startEdit = (item) => setForm({
    id: item.id,
    name: item.name,
    description: item.description,
    price: String(item.price),
    available: item.available,
  });

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    const price = Number(form.price);
    if (form.name.trim().length < 2) {
      setError('Укажите название позиции');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Цена должна быть больше нуля');
      return;
    }

    setSaving(true);
    const payload = {
      id: form.id,
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      available: Boolean(form.available),
    };
    await api.saveMenuItem(payload);
    onChange((prev) => (form.id
      ? prev.map((entry) => (entry.id === form.id ? { ...entry, ...payload } : entry))
      : [...prev, { ...payload, id: `local-${Date.now()}` }]));
    reset();
    setSaving(false);
  };

  const remove = async (item) => {
    if (!window.confirm(`Удалить «${item.name}» из меню?`)) return;
    await api.deleteMenuItem(item.id);
    onChange((prev) => prev.filter((entry) => entry.id !== item.id));
    if (form.id === item.id) reset();
  };

  const toggleAvailable = async (item) => {
    const next = { ...item, available: !item.available };
    await api.saveMenuItem(next);
    onChange((prev) => prev.map((entry) => (entry.id === item.id ? next : entry)));
  };

  return (
    <div className="admin-grid">
      <div className="admin-card">
        <div className="admin-card-head">
          <h2>Позиции меню</h2>
          <span className={source === 'api' ? 'source-badge' : 'source-badge demo'}>
            {source === 'api' ? 'данные с сервера' : 'демо'}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="muted">Меню пустое.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Цена</th>
                <th>В продаже</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={form.id === item.id ? 'active' : undefined}>
                  <td>
                    <strong>{item.name}</strong>
                    <div className="muted small">{item.description}</div>
                  </td>
                  <td className="nowrap">{item.price} ₽</td>
                  <td>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={item.available}
                        onChange={() => toggleAvailable(item)}
                        aria-label={`В продаже: ${item.name}`}
                      />
                      <span>{item.available ? 'да' : 'нет'}</span>
                    </label>
                  </td>
                  <td className="admin-row-actions">
                    <button type="button" className="ghost-button small" onClick={() => startEdit(item)}>Изменить</button>
                    <button type="button" className="danger-button small" onClick={() => remove(item)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <form className="admin-card admin-form" onSubmit={save}>
        <h2>{form.id ? 'Изменить позицию' : 'Новая позиция'}</h2>
        <label>Название
          <input type="text" value={form.name} onChange={update('name')} placeholder="Флэт уайт" />
        </label>
        <label>Описание
          <textarea rows="2" value={form.description} onChange={update('description')} placeholder="Двойной эспрессо и молоко" />
        </label>
        <label>Цена, ₽
          <input type="text" inputMode="numeric" value={form.price} onChange={update('price')} placeholder="250" />
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={form.available} onChange={update('available')} />
          Доступно к заказу
        </label>

        {error && <p className="form-message error" role="alert">{error}</p>}

        <div className="admin-form-actions">
          <button type="submit" className="submit-button" disabled={saving}>
            {saving ? 'Сохраняем…' : form.id ? 'Сохранить' : 'Добавить в меню'}
          </button>
          {form.id && <button type="button" className="ghost-button" onClick={reset}>Отмена</button>}
        </div>
      </form>
    </div>
  );
}
