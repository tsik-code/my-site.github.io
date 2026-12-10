import { api, ApiError } from './client';

export { ApiError };

function normalizeItem(item, requestedQty) {
  return {
    id: String(item.id ?? item.product_id),
    name: item.name ?? item.title ?? 'Товар',
    price: Number(item.price ?? 0),
    image: item.image ?? item.media ?? '',
    qty: Math.max(1, Number(requestedQty ?? item.qty ?? 1)),
  };
}

export function toOrderPayload(items, customer = {}) {
  return {
    items: items.map((item) => ({
      product_id: Number(item.id),
      quantity: item.qty,
    })),
    customer,
  };
}

export const cartApi = {
  async addItem(product, quantity = 1) {
    const data = await api.post('/cart/items', {
      product_id: Number(product.id),
      quantity,
    });
    return normalizeItem({ ...product, ...data }, quantity);
  },

  async updateItem(id, quantity) {
    const data = await api.post(`/cart/items/${encodeURIComponent(id)}`, { quantity });
    return data;
  },

  async removeItem(id) {
    return api.post(`/cart/items/${encodeURIComponent(id)}/remove`, {});
  },

  async createOrder(items, customer) {
    return api.post('/orders', toOrderPayload(items, customer));
  },

  async checkHealth(signal) {
    return api.get('/health', { signal, timeout: 4000 });
  },
};
