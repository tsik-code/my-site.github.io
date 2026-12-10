import { useEffect, useState } from 'react';
import { Link } from '../router/router.jsx';
import { useCart } from '../../../context/cartStore';
import { cartApi, ApiError } from '../../api/cart';
import { API_BASE_URL } from '../../api/client';
import { formatPrice } from '../../../utils/format';

const EMPTY_FORM = { name: '', phone: '', address: '', comment: '' };

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Укажите имя';
  const digits = form.phone.replace(/\D/g, '');
  if (digits.length < 10) errors.phone = 'Телефон не короче 10 цифр';
  if (form.address.trim().length < 5) errors.address = 'Укажите адрес доставки';
  return errors;
}

export default function CartPage() {
  const { items, totalCount, totalPrice, setQty, increment, decrement, removeItem, clear } = useCart();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [apiOnline, setApiOnline] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    cartApi.checkHealth(controller.signal)
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
    return () => controller.abort();
  }, []);

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleQtyInput = (id) => (event) => {
    const value = Number.parseInt(event.target.value, 10);
    if (Number.isFinite(value)) setQty(id, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('idle');
      setMessage('Проверьте поля формы.');
      return;
    }

    setStatus('sending');
    setMessage('');
    try {
      const data = await cartApi.createOrder(items, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        comment: form.comment.trim(),
      });
      setOrderId(data?.id ?? data?.order_id ?? null);
      setStatus('success');
      setMessage(data?.message ?? 'Заказ принят. Мы свяжемся с вами для подтверждения.');
      clear();
      setForm(EMPTY_FORM);
    } catch (error) {
      setStatus('error');
      if (error instanceof ApiError) {
        setMessage(
          error.status === 422
            ? 'Сервер не принял данные заказа. Проверьте телефон и адрес.'
            : error.message,
        );
      } else {
        setMessage('Не удалось оформить заказ. Попробуйте ещё раз.');
      }
    }
  };

  if (items.length === 0) {
    return (
      <section className="cart-page">
        <h1>Корзина</h1>
        {status === 'success' ? (
          <div className="cart-empty">
            <p className="cart-success" role="status">{message}</p>
            {orderId != null && <p className="muted">Номер заказа: {orderId}</p>}
            <Link className="button" to="/">Вернуться в меню</Link>
          </div>
        ) : (
          <div className="cart-empty">
            <p>Корзина пуста. Добавьте напиток или выпечку из меню.</p>
            <Link className="button" to="/">Открыть меню</Link>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-head">
        <h1>Корзина</h1>
        <button type="button" className="link-button" onClick={clear}>Очистить</button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <article className="cart-row" key={item.id}>
              <div className="cart-row-info">
                <h3>{item.name}</h3>
                <p className="muted">{formatPrice(item.price)} за штуку</p>
              </div>
              <div className="qty">
                <button
                  type="button"
                  aria-label={`Уменьшить количество ${item.name}`}
                  onClick={() => decrement(item.id)}
                  disabled={item.qty <= 1}
                >−</button>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={item.qty}
                  onChange={handleQtyInput(item.id)}
                  aria-label={`Количество, ${item.name}`}
                />
                <button
                  type="button"
                  aria-label={`Увеличить количество ${item.name}`}
                  onClick={() => increment(item.id)}
                  disabled={item.qty >= 99}
                >+</button>
              </div>
              <strong className="cart-row-sum">{formatPrice(item.qty * item.price)}</strong>
              <button
                type="button"
                className="remove-button"
                aria-label={`Удалить ${item.name}`}
                onClick={() => removeItem(item.id)}
              >×</button>
            </article>
          ))}
        </div>

        <aside className="cart-summary">
          <h2>Итого</h2>
          <dl>
            <div>
              <dt>Товаров</dt>
              <dd>{totalCount}</dd>
            </div>
            <div className="cart-total">
              <dt>Сумма</dt>
              <dd>{formatPrice(totalPrice)}</dd>
            </div>
          </dl>

          <form className="cart-form" onSubmit={handleSubmit} noValidate>
            <label>
              Имя
              <input
                type="text"
                value={form.name}
                onChange={update('name')}
                aria-invalid={Boolean(errors.name)}
                autoComplete="name"
                placeholder="Анна"
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </label>
            <label>
              Телефон
              <input
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                aria-invalid={Boolean(errors.phone)}
                autoComplete="tel"
                placeholder="+7 900 000-00-00"
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </label>
            <label>
              Адрес доставки
              <input
                type="text"
                value={form.address}
                onChange={update('address')}
                aria-invalid={Boolean(errors.address)}
                autoComplete="street-address"
                placeholder="Улица, дом, квартира"
              />
              {errors.address && <span className="field-error">{errors.address}</span>}
            </label>
            <label>
              Комментарий
              <textarea
                rows="2"
                value={form.comment}
                onChange={update('comment')}
                placeholder="Без сахара, подъезд со двора"
              />
            </label>

            <button type="submit" className="submit-button" disabled={status === 'sending'}>
              {status === 'sending' ? 'Отправляем…' : `Оформить заказ · ${formatPrice(totalPrice)}`}
            </button>

            {message && (
              <p
                className={status === 'error' ? 'form-message error' : 'form-message'}
                role={status === 'error' ? 'alert' : 'status'}
              >
                {message}
              </p>
            )}

            <p className="api-hint">
              {apiOnline === null && 'Проверяем связь с сервером…'}
              {apiOnline === true && 'Сервер заказов на связи.'}
              {apiOnline === false && (
                <>Сервер заказов не отвечает ({API_BASE_URL}). Корзина сохранена на устройстве, заказ не отправлен.</>
              )}
            </p>
          </form>
        </aside>
      </div>
    </section>
  );
}
