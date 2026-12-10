import { useMemo, useRef, useState } from 'react';
import { useLocations } from '../../api/useLocations';
import { useRoute } from '../router/routeStore.js';
import { Link } from '../router/router.jsx';
import MapCanvas from './MapCanvas';
import './map.css';

export default function LocationsPage() {
  const { locations, source, loading, error } = useLocations();
  const { navigate } = useRoute();
  const [activeId, setActiveId] = useState(null);
  const listRef = useRef(null);

  const active = useMemo(
    () => locations.find((item) => item.id === activeId) ?? locations[0] ?? null,
    [locations, activeId],
  );

  const select = (id) => {
    setActiveId(id);
    const node = listRef.current?.querySelector(`[data-id="${id}"]`);
    if (typeof node?.scrollIntoView === 'function') {
      node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };

  return (
    <section className="locations-page">
      <div className="locations-head">
        <div>
          <p className="eyebrow">О КОМПАНИИ</p>
          <h1>Наши точки</h1>
          <p className="muted locations-lead">
            Кофейни и рестораны в городе. Выберите точку на карте или в списке — покажем адрес и часы работы.
          </p>
        </div>
        {source === 'api' ? (
          <span className="source-badge">данные с сервера</span>
        ) : (
          <span className="source-badge">демо-адреса</span>
        )}
      </div>

      {error && <p className="api-warning" role="status">{error}</p>}

      {!loading && locations.length === 0 ? (
        <div className="cart-empty">
          <p>Пока нет точек на карте.</p>
        </div>
      ) : (
        <div className="locations-layout">
          <div className="map-frame">
            <MapCanvas locations={locations} activeId={active?.id} onSelect={select} />
          </div>

          <div className="locations-side">
            <ul className="locations-list" ref={listRef} aria-label="Список кофеен">
              {locations.map((item) => {
                const isActive = active?.id === item.id;
                return (
                  <li key={item.id} data-id={item.id}>
                    <button
                      type="button"
                      className={isActive ? 'location-card active' : 'location-card'}
                      aria-pressed={isActive}
                      onClick={() => select(item.id)}
                    >
                      <span className="location-name">{item.name}</span>
                      <span className="location-address">{item.address}</span>
                      <span className="muted">{item.hours}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {active && (
              <div className="location-details">
                <h2>{active.name}</h2>
                <p className="muted">{active.district}</p>
                <dl>
                  <div>
                    <dt>Адрес</dt>
                    <dd>{active.address}</dd>
                  </div>
                  <div>
                    <dt>Часы работы</dt>
                    <dd>{active.hours}</dd>
                  </div>
                  <div>
                    <dt>Телефон</dt>
                    <dd>
                      <a href={`tel:${active.phone.replace(/[^\d+]/g, '')}`}>{active.phone}</a>
                    </dd>
                  </div>
                </dl>
                {active.features.length > 0 && (
                  <p className="location-chips">
                    {active.features.map((feature) => (
                      <span key={feature} className="chip">{feature}</span>
                    ))}
                  </p>
                )}
                <div className="location-actions">
                  <a
                    className="button"
                    href={`https://yandex.ru/maps/?pt=${active.lng},${active.lat}&z=16&l=map`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Открыть в Яндекс Картах
                  </a>
                  <button type="button" className="ghost-button" onClick={() => navigate('/')}>
                    Заказать доставку
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <p className="locations-note">
        Координаты точек — демонстрационные. <Link to="/">Вернуться в меню</Link>
      </p>
    </section>
  );
}
