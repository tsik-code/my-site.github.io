import { useMemo, useState } from 'react';
import styles from './styles.js';

const PADDING = 0.12;

function projectLocations(locations) {
  const lats = locations.map((item) => item.lat);
  const lngs = locations.map((item) => item.lng);
  const minLat = Math.min(...lats) - PADDING;
  const maxLat = Math.max(...lats) + PADDING;
  const minLng = Math.min(...lngs) - PADDING;
  const maxLng = Math.max(...lngs) + PADDING;
  const spanLat = maxLat - minLat || 1;
  const spanLng = maxLng - minLng || 1;

  return locations.map((item) => ({
    ...item,
    x: ((item.lng - minLng) / spanLng) * 100,
    y: ((maxLat - item.lat) / spanLat) * 100,
  }));
}

export default function MapCanvas({ locations, activeId, onSelect }) {
  const [zoom, setZoom] = useState(1);
  const points = useMemo(() => projectLocations(locations), [locations]);
  const active = points.find((item) => item.id === activeId);

  const changeZoom = (delta) => setZoom((value) => Math.min(2.5, Math.max(1, Number((value + delta).toFixed(2)))));

  return (
    <div className={styles.map}>
      <div className={styles.toolbar}>
        <button type="button" onClick={() => changeZoom(0.25)} aria-label="Приблизить карту">+</button>
        <button type="button" onClick={() => changeZoom(-0.25)} aria-label="Отдалить карту">−</button>
        <button type="button" onClick={() => setZoom(1)} aria-label="Сбросить масштаб">⤢</button>
      </div>

      <svg
        className={styles.canvas}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Карта с ${locations.length} точками`}
      >
        <defs>
          <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M 5 0 L 0 0 0 5" fill="none" stroke="#e6dbcd" strokeWidth="0.2" />
          </pattern>
          <linearGradient id="river" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cfe0e6" />
            <stop offset="100%" stopColor="#b9d1da" />
          </linearGradient>
        </defs>

        <g transform={`translate(${50 - 50 * zoom} ${50 - 50 * zoom}) scale(${zoom})`}>
          <rect width="100" height="100" fill="#f6f1e9" />
          <rect width="100" height="100" fill="url(#grid)" />
          <path d="M 0 62 C 20 58 32 70 50 66 C 66 62 78 74 100 70 L 100 82 C 78 86 66 74 50 78 C 32 82 20 70 0 74 Z" fill="url(#river)" opacity="0.8" />
          <path d="M 12 0 L 24 100" stroke="#efe6d8" strokeWidth="2.5" fill="none" />
          <path d="M 0 34 L 100 26" stroke="#efe6d8" strokeWidth="2" fill="none" />
          <path d="M 70 0 L 62 100" stroke="#efe6d8" strokeWidth="1.8" fill="none" />
          <path d="M 0 88 L 100 84" stroke="#efe6d8" strokeWidth="1.6" fill="none" />

          {points.map((point) => {
            const isActive = point.id === activeId;
            return (
              <g
                key={point.id}
                transform={`translate(${point.x} ${point.y}) scale(${1 / zoom})`}
                className={isActive ? `${styles.pin} ${styles.pinActive}` : styles.pin}
                onClick={() => onSelect(point.id)}
                role="button"
                tabIndex={0}
                aria-label={`${point.name}, ${point.address}`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(point.id);
                  }
                }}
              >
                {isActive && <circle r="3.2" fill="#704b35" opacity="0.18" />}
                <path
                  d="M0 0 C-2.2 -2.6 -3.4 -4.2 -3.4 -5.6 A3.4 3.4 0 1 1 3.4 -5.6 C3.4 -4.2 2.2 -2.6 0 0 Z"
                  fill={isActive ? '#704b35' : '#a3765a'}
                />
                <circle cy="-5.6" r="1.4" fill="#fff" />
              </g>
            );
          })}
        </g>
      </svg>

      {active && (
        <div className={styles.popup}>
          <strong>{active.name}</strong>
          <span>{active.address}</span>
          <span>{active.hours}</span>
        </div>
      )}
    </div>
  );
}
