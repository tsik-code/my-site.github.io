const demoLocations = [
  {
    id: 1,
    name: 'Бодрый зёрнышко · Центр',
    address: 'ул. Ленина, 24',
    district: 'Центральный район',
    lat: 56.8348,
    lng: 60.5975,
    phone: '+7 343 200-10-01',
    hours: '8:00 – 20:00',
    features: ['зал', 'самовывоз', 'доставка'],
  },
  {
    id: 2,
    name: 'Бодрый зёрнышко · Вокзальная',
    address: 'пр. Космонавтов, 12',
    district: 'Железнодорожный район',
    lat: 56.8587,
    lng: 60.6192,
    phone: '+7 343 200-10-02',
    hours: '7:00 – 21:00',
    features: ['с собой', 'самовывоз', 'завтраки'],
  },
  {
    id: 3,
    name: 'Бодрый зёрнышко · Автовокзал',
    address: 'ул. Чебышёва, 5',
    district: 'Верх-Исетский район',
    lat: 56.8321,
    lng: 60.6014,
    phone: '+7 343 200-10-03',
    hours: '8:00 – 19:00',
    features: ['с собой', 'завтраки'],
  },
  {
    id: 4,
    name: 'Бодрый зёрнышко · Сортировка',
    address: 'ул. Кузнецова, 41',
    district: 'Орджоникидзевский район',
    lat: 56.8907,
    lng: 60.5724,
    phone: '+7 343 200-10-04',
    hours: '9:00 – 18:00',
    features: ['зал', 'доставка'],
  },
];

export default demoLocations;

export function normalizeLocation(item, index) {
  const lat = Number(item.lat ?? item.latitude ?? item.coords?.lat);
  const lng = Number(item.lng ?? item.lon ?? item.longitude ?? item.coords?.lng);
  return {
    id: String(item.id ?? index),
    name: item.name ?? item.title ?? 'Точка',
    address: item.address ?? '',
    district: item.district ?? '',
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
    phone: item.phone ?? '',
    hours: item.hours ?? item.working_hours ?? '',
    features: Array.isArray(item.features) ? item.features : [],
  };
}
