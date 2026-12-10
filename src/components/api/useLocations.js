import { useEffect, useState } from 'react';
import { api, API_BASE_URL } from './client';
import demoLocations, { normalizeLocation } from './locations';

export function useLocations() {
  const [locations, setLocations] = useState(demoLocations);
  const [source, setSource] = useState('demo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    api.get('/locations', { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.items ?? data?.locations ?? [];
        if (list.length === 0) {
          setSource('demo');
          return;
        }
        setLocations(list.map(normalizeLocation).filter((item) => item.lat !== null && item.lng !== null));
        setSource('api');
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setSource('demo');
        setError(`Точки не получены с ${API_BASE_URL}. Показаны демо-адреса: ${err.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return { locations, source, loading, error };
}
