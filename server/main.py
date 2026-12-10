from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(title="Бодрый зёрнышко API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- модели ----------

class Product(BaseModel):
    id: int
    name: str
    description: str = ""
    price: int
    image: str = ""


class MenuItemIn(BaseModel):
    name: str
    description: str = ""
    price: int
    available: bool = True


class CartItemIn(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=99)


class QuantityIn(BaseModel):
    quantity: int = Field(ge=1, le=99)


class Customer(BaseModel):
    name: str = ""
    phone: str = ""
    address: str = ""
    comment: str = ""


class OrderLine(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=99)


class OrderIn(BaseModel):
    items: list[OrderLine]
    customer: Customer = Customer()


class LoginIn(BaseModel):
    login: str
    password: str


class BlockIn(BaseModel):
    blocked: bool


class LocationIn(BaseModel):
    name: str
    address: str = ""
    district: str = ""
    lat: float
    lng: float
    phone: str = ""
    hours: str = ""


# ---------- «база» в памяти ----------

PRODUCTS: list[dict] = [
    {"id": 1, "name": "Капучино", "description": "Эспрессо, молоко и воздушная пенка", "price": 220, "image": "", "available": True},
    {"id": 2, "name": "Латте", "description": "Нежный кофе с подогретым молоком", "price": 240, "image": "", "available": True},
    {"id": 3, "name": "Американо", "description": "Крепкий эспрессо с горячей водой", "price": 180, "image": "", "available": True},
    {"id": 4, "name": "Круассан", "description": "Свежая слоёная выпечка", "price": 150, "image": "", "available": False},
]

LOCATIONS: list[dict] = [
    {"id": 1, "name": "Бодрый зёрнышко · Центр", "address": "ул. Ленина, 24", "district": "Центральный район",
     "lat": 56.8348, "lng": 60.5975, "phone": "+7 343 200-10-01", "hours": "8:00 – 20:00",
     "features": ["зал", "самовывоз", "доставка"]},
    {"id": 2, "name": "Бодрый зёрнышко · Вокзальная", "address": "пр. Космонавтов, 12", "district": "Железнодорожный район",
     "lat": 56.8587, "lng": 60.6192, "phone": "+7 343 200-10-02", "hours": "7:00 – 21:00",
     "features": ["с собой", "самовывоз", "завтраки"]},
]

USERS: list[dict] = [
    {"id": "u1", "name": "Анна Петрова", "email": "anna@example.ru", "phone": "+7 900 111-22-33",
     "role": "admin", "login": "admin", "password": "admin123", "orders": 12, "blocked": False},
    {"id": "u2", "name": "Иван Смирнов", "email": "ivan@example.ru", "phone": "+7 900 222-33-44",
     "role": "client", "login": "ivan", "password": "ivan123", "orders": 3, "blocked": False},
    {"id": "u3", "name": "Ольга Ким", "email": "olga@example.ru", "phone": "+7 900 333-44-55",
     "role": "manager", "login": "olga", "password": "olga123", "orders": 0, "blocked": True},
]

CART: dict[int, int] = {}
ORDERS: list[dict] = []


def find_product(product_id: int) -> dict:
    for p in PRODUCTS:
        if p["id"] == product_id:
            return p
    raise HTTPException(status_code=404, detail="Товар не найден")


def public_product(p: dict) -> dict:
    return {k: p[k] for k in ("id", "name", "description", "price", "image")}


def public_user(u: dict) -> dict:
    return {k: u[k] for k in ("id", "name", "email", "phone", "role", "orders", "blocked")}


def current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Нужен токен администратора")
    token = authorization.removeprefix("Bearer ").strip()
    for u in USERS:
        if u["login"] == token:
            if u["blocked"]:
                raise HTTPException(status_code=403, detail="Пользователь заблокирован")
            if u["role"] != "admin":
                raise HTTPException(status_code=403, detail="Доступ только для администратора")
            return u
    raise HTTPException(status_code=401, detail="Токен недействителен")


# ---------- служебное ----------

@app.get("/health")
def health():
    return {"status": "ok"}


# ---------- меню ----------

@app.get("/products", response_model=list[Product])
def get_products():
    return [public_product(p) for p in PRODUCTS if p["available"]]


# ---------- корзина ----------

@app.post("/cart/items")
def add_to_cart(body: CartItemIn):
    product = find_product(body.product_id)
    if not product["available"]:
        raise HTTPException(status_code=409, detail="Товар временно недоступен")
    CART[product["id"]] = min(99, CART.get(product["id"], 0) + body.quantity)
    return {**public_product(product), "qty": CART[product["id"]]}


@app.post("/cart/items/{product_id}")
def update_cart_item(product_id: int, body: QuantityIn):
    find_product(product_id)
    CART[product_id] = body.quantity
    return {"product_id": product_id, "quantity": body.quantity}


@app.post("/cart/items/{product_id}/remove")
def remove_from_cart(product_id: int):
    CART.pop(product_id, None)
    return {"removed": product_id}


# ---------- заказ ----------

@app.post("/orders")
def create_order(body: OrderIn):
    if not body.items:
        raise HTTPException(status_code=422, detail="Корзина пуста")
    total = 0
    lines = []
    for line in body.items:
        product = find_product(line.product_id)
        if not product["available"]:
            raise HTTPException(status_code=409, detail=f"«{product['name']}» сейчас недоступен")
        total += product["price"] * line.quantity
        lines.append({"name": product["name"], "price": product["price"], "quantity": line.quantity})

    order = {
        "id": len(ORDERS) + 1,
        "items": lines,
        "customer": body.customer.model_dump(),
        "total": total,
    }
    ORDERS.append(order)
    CART.clear()
    return {"id": order["id"], "message": f"Заказ №{order['id']} принят на сумму {total} ₽"}


# ---------- локации ----------

@app.get("/locations")
def get_locations():
    return LOCATIONS


# ---------- авторизация ----------

@app.post("/auth/login")
def login(body: LoginIn):
    for u in USERS:
        if u["login"] == body.login and u["password"] == body.password:
            if u["blocked"]:
                raise HTTPException(status_code=403, detail="Пользователь заблокирован")
            if u["role"] != "admin":
                raise HTTPException(status_code=403, detail="Вход разрешён только сотрудникам")
            # В демо токен = логин. В реальном проекте — подписанный JWT.
            return {"access_token": body.login, "login": u["login"], "role": u["role"]}
    raise HTTPException(status_code=401, detail="Неверный логин или пароль")


@app.get("/auth/me")
def me(user: dict = Depends(current_user)):
    return {"login": user["login"], "name": user["name"], "role": user["role"]}


# ---------- админка ----------

@app.get("/admin/locations")
def admin_locations(_: dict = Depends(current_user)):
    return LOCATIONS


@app.post("/admin/locations")
def create_location(body: LocationIn, _: dict = Depends(current_user)):
    location = {"id": max([l["id"] for l in LOCATIONS], default=0) + 1, "features": [], **body.model_dump()}
    LOCATIONS.append(location)
    return location


@app.put("/admin/locations/{location_id}")
def update_location(location_id: int, body: LocationIn, _: dict = Depends(current_user)):
    for location in LOCATIONS:
        if location["id"] == location_id:
            location.update(body.model_dump())
            return location
    raise HTTPException(status_code=404, detail="Точка не найдена")


@app.delete("/admin/locations/{location_id}")
def delete_location(location_id: int, _: dict = Depends(current_user)):
    global LOCATIONS
    before = len(LOCATIONS)
    LOCATIONS = [l for l in LOCATIONS if l["id"] != location_id]
    if len(LOCATIONS) == before:
        raise HTTPException(status_code=404, detail="Точка не найдена")
    return {"deleted": location_id}


@app.get("/admin/menu")
def admin_menu(_: dict = Depends(current_user)):
    return [{"id": p["id"], "name": p["name"], "description": p["description"],
             "price": p["price"], "available": p["available"]} for p in PRODUCTS]


@app.post("/admin/menu")
def create_menu_item(body: MenuItemIn, _: dict = Depends(current_user)):
    item = {"id": max([p["id"] for p in PRODUCTS], default=0) + 1, "image": "", **body.model_dump()}
    PRODUCTS.append(item)
    return item


@app.put("/admin/menu/{item_id}")
def update_menu_item(item_id: int, body: MenuItemIn, _: dict = Depends(current_user)):
    product = find_product(item_id)
    product.update(body.model_dump())
    return product


@app.delete("/admin/menu/{item_id}")
def delete_menu_item(item_id: int, _: dict = Depends(current_user)):
    find_product(item_id)
    PRODUCTS.remove(next(p for p in PRODUCTS if p["id"] == item_id))
    return {"deleted": item_id}


@app.get("/admin/users")
def admin_users(_: dict = Depends(current_user)):
    return [public_user(u) for u in USERS]


@app.patch("/admin/users/{user_id}/block")
def block_user(user_id: str, body: BlockIn, _: dict = Depends(current_user)):
    for u in USERS:
        if u["id"] == user_id:
            u["blocked"] = body.blocked
            return public_user(u)
    raise HTTPException(status_code=404, detail="Пользователь не найден")
