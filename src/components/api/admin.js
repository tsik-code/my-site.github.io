import { api } from './client';
import { attachAuth } from './auth';
import { normalizeLocation } from './locations';
import demoLocations from './locations';

const DEMO_USERS = [
  { id: 'u1', name: 'Анна Петрова', email: 'anna@example.ru', phone: '+7 900 111-22-33', role: 'client', orders: 12, blocked: false },
  { id: 'u2', name: 'Иван Смирнов', email: 'ivan@example.ru', phone: '+7 900 222-33-44', role: 'client', orders: 3, blocked: false },
  { id: 'u3', name: 'Ольга Ким', email: 'olga@example.ru', phone: '+7 900 333-44-55', role: 'manager', orders: 0, blocked: true },
];

const DEMO_MENU = [
  { id: '1', name: 'Капучино', description: 'Эспрессо, молоко и воздушная пенка', price: 220, available: true },
  { id: '2', name: 'Латте', description: 'Нежный кофе с подогретым молоком', price: 240, available: true },
  { id: '3', name: 'Американо', description: 'Крепкий эспрессо с горячей водой', price: 180, available: true },
  { id: '4', name: 'Круассан', description: 'Свежая слоёная выпечка', price: 150, available: false },
];

let demoState = null;

function getDemoState() {
  if (!demoState) {
    demoState = {
      locations: demoLocations.map((item) => ({ ...item })),
      menu: DEMO_MENU.map((item) => ({ ...item })),
      users: DEMO_USERS.map((item) => ({ ...item })),
    };
  }
  return demoState;
}

function normalizeUser(item, index) {
  return {
    id: String(item.id ?? index),
    name: item.name ?? item.full_name ?? item.email ?? 'Пользователь',
    email: item.email ?? '',
    phone: item.phone ?? '',
    role: item.role ?? 'client',
    orders: Number(item.orders ?? item.orders_count ?? 0),
    blocked: Boolean(item.blocked ?? item.is_blocked),
  };
}

function normalizeMenuItem(item, index) {
  return {
    id: String(item.id ?? index),
    name: item.name ?? item.title ?? 'Позиция',
    description: item.description ?? '',
    price: Number(item.price ?? 0),
    available: item.available ?? item.is_available ?? true,
  };
}

export function createAdminApi(token) {
  const auth = (options) => attachAuth(token, options);

  const asList = (data) => (Array.isArray(data) ? data : data?.items ?? data?.data ?? []);

  const withDemo = async (call, fallback) => {
    try {
      const data = await call();
      return { data, source: 'api' };
    } catch {
      return { data: fallback(), source: 'demo' };
    }
  };

  return {
    token,

    async locations() {
      const result = await withDemo(
        () => api.get('/admin/locations', auth()).then(asList).then((list) => list.map(normalizeLocation)),
        () => getDemoState().locations,
      );
      if (result.source === 'api') getDemoState().locations = result.data;
      else result.data = result.data.map((item) => ({ ...item }));
      return result;
    },

    async saveLocation(location) {
      const payload = {
        name: location.name,
        address: location.address,
        district: location.district,
        lat: Number(location.lat),
        lng: Number(location.lng),
        phone: location.phone,
        hours: location.hours,
      };
      if (!location.id) {
        return withDemo(
          () => api.post('/admin/locations', payload, auth()),
          () => ({ ...location, id: `local-${Date.now()}` }),
        );
      }
      return withDemo(
        () => api.put(`/admin/locations/${encodeURIComponent(location.id)}`, payload, auth()),
        () => ({ ...location }),
      );
    },

    async deleteLocation(id) {
      return withDemo(
        () => api.del(`/admin/locations/${encodeURIComponent(id)}`, auth()),
        () => true,
      );
    },

    async menu() {
      const result = await withDemo(
        () => api.get('/admin/menu', auth()).then(asList).then((list) => list.map(normalizeMenuItem)),
        () => getDemoState().menu.map((item) => ({ ...item })),
      );
      if (result.source === 'api') getDemoState().menu = result.data;
      return result;
    },

    async saveMenuItem(item) {
      const payload = {
        name: item.name,
        description: item.description,
        price: Number(item.price),
        available: Boolean(item.available),
      };
      if (!item.id) {
        return withDemo(
          () => api.post('/admin/menu', payload, auth()),
          () => ({ ...item, id: `local-${Date.now()}` }),
        );
      }
      return withDemo(
        () => api.put(`/admin/menu/${encodeURIComponent(item.id)}`, payload, auth()),
        () => ({ ...item }),
      );
    },

    async deleteMenuItem(id) {
      return withDemo(
        () => api.del(`/admin/menu/${encodeURIComponent(id)}`, auth()),
        () => true,
      );
    },

    async users() {
      const result = await withDemo(
        () => api.get('/admin/users', auth()).then(asList).then((list) => list.map(normalizeUser)),
        () => getDemoState().users.map((item) => ({ ...item })),
      );
      if (result.source === 'api') getDemoState().users = result.data;
      return result;
    },

    async setBlocked(id, blocked) {
      return withDemo(
        () => api.patch(`/admin/users/${encodeURIComponent(id)}/block`, { blocked }, auth()),
        () => true,
      );
    },
  };
}
