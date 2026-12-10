import { useEffect, useState } from 'react';
import { api, API_BASE_URL } from './client';
import demoProducts from './products';

function normalizeProduct(item, index) {
  return {
    id: String(item.id ?? item.product_id ?? index),
    name: item.name ?? item.title ?? 'Товар',
    description: item.description ?? '',
    price: Number(item.price ?? 0),
    image: item.image ?? item.media ?? '',
  };
}

export default function useProducts({ demo = false } = {}) {
  const [products, setProducts] = useState(demo ? demoProducts : []);
  const [source, setSource] = useState(demo ? 'demo' : 'loading');
  const [error, setError] = useState('');

  useEffect(() => {
    if (demo) return undefined;
    let active = true;
    const controller = new AbortController();

    api.get('/products', { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.items ?? data?.products ?? [];
        if (list.length === 0) {
          setProducts(demoProducts);
          setSource('demo');
          setError('');
          return;
        }
        setProducts(list.map(normalizeProduct));
        setSource('api');
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setProducts(demoProducts);
        setSource('demo');
        setError(`Меню не получено с ${API_BASE_URL}. Показано демо-меню: ${err.message}`);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo]);

  return { products, source, error };
}
