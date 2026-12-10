# Бодрый зёрнышко — сайт кофейни

React + Vite. Есть меню, корзина (`/cart`) и клиентский слой для FastAPI.

## Запуск

```
npm install
npm run dev      # разработка
npm run build    # сборка в dist/
npm run lint
```

## Адрес API

Бэкенд задаётся переменной окружения `VITE_API_BASE_URL` (см. `.env.example`),
по умолчанию — `http://127.0.0.1:8000`. Скопируйте `.env.example` в `.env` и поменяйте адрес.

## Какие запросы отправляет сайт

Слой запросов — `src/components/api/client.js`, ручки — `src/components/api/cart.js`,
`src/components/api/useProducts.js`. Поля товаров в ответе: `id`, `name`/`title`,
`description`, `price`, `image`/`media` (разные варианты имён допустимы).

| Метод | Путь | Тело | Ответ |
|---|---|---|---|
| GET | `/products` | — | массив товаров или `{ items: [...] }` / `{ products: [...] }` |
| GET | `/health` | — | проверка связи (любой 2xx), страница корзины |
| POST | `/cart/items` | `{ "product_id": 1, "quantity": 1 }` | товар (необязательно) |
| POST | `/cart/items/{id}` | `{ "quantity": 2 }` | — |
| POST | `/cart/items/{id}/remove` | `{}` | — |
| POST | `/orders` | `{ "items": [{ "product_id": 1, "quantity": 2 }], "customer": { "name", "phone", "address", "comment" } }` | `{ "id": 10, "message": "..." }` |

Корзина хранится в браузере (`localStorage`) и сразу работает без сервера.
Если FastAPI недоступен, меню показывается из демо-набора с подписью, а заказ
не отправляется: страница честно сообщает об отсутствии связи.

Чтобы бэкенд пускал запросы с сайта (dev или другой origin), нужен CORS:
`allow_origins=["http://localhost:5173", "http://localhost:5199"]`, методы
`GET, POST`. Если сайт и API раздаются с одного адреса, CORS не нужен.

## Вход и админ-панель

- /login — вход администратора (демо без сервера: dmin / dmin123).
- /admin — панель с разделами «Места», «Меню», «Пользователи» (поиск, фильтры, блокировка/разблокировка).

Ручки FastAPI (токен передаётся как `Authorization: Bearer <token>`):

| Метод | Путь | Назначение |
|---|---|---|
| POST | `/auth/login` | `{ "login", "password" }` → `{ "access_token", "login", "role" }`; пускаются только `role: "admin"` |
| GET | `/auth/me` | проверка токена при загрузке |
| GET / POST / PUT / DELETE | `/admin/locations`, `/admin/locations/{id}` | точки |
| GET / POST / PUT / DELETE | `/admin/menu`, `/admin/menu/{id}` | меню |
| GET | `/admin/users` | список пользователей |
| PATCH | `/admin/users/{id}/block` | `{ "blocked": true|false }` |

Если сервер недоступен, панель работает на демо-данных этой сессии и честно это подписывает.