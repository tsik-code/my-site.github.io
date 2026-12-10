import './App.css'
import { CartProvider } from './context/CartContext';
import { useCart } from './context/cartStore';
import { RouterProvider } from './components/ui/router/router.jsx';
import { useRoute } from './components/ui/router/routeStore.js';
import { Link } from './components/ui/router/router.jsx';
import Myheader from "./components/ui/header/MyHeader";
import Myhero from "./components/ui/hero/myhero";
import ProductList from "./components/ui/productList/ProductList";
import CartPage from "./components/ui/cart/CartPage";
import LocationsPage from "./components/ui/locations/LocationsPage";
import LoginPage from './components/ui/auth/LoginPage';
import RequireAdmin from './components/ui/auth/RequireAdmin';
import AdminPage from './components/ui/admin/AdminPage';
import AuthProvider from './context/AuthProvider';
import { useAuth } from './context/authStore';
import useProducts from "./components/api/useProducts";

function MenuPage() {
  const { products, source, error } = useProducts();
  const { addItem } = useCart();

  return (
    <>
      <Myhero />

      <section className="menu" id="menu">
        <div className="menu-head">
          <h2>Наше меню</h2>
          {source === 'api' && <span className="source-badge">данные с сервера</span>}
          {source === 'demo' && <span className="source-badge">демо-меню</span>}
        </div>
        {error && <p className="api-warning" role="status">{error}</p>}
        <ProductList products={products} onAdd={(product) => addItem(product, 1)} />
      </section>
    </>
  );
}

function NotFound() {
  return (
    <section className="cart-page">
      <h1>Страница не найдена</h1>
      <p><a className="button" href="/">Вернуться в меню</a></p>
    </section>
  );
}

function AdminShell() {
  const { isAuthenticated, logout, login } = useAuth();
  return (
    <>
      <div className="admin-topline">
        <span className="muted">Админ-панель{isAuthenticated && login ? ` · ${login}` : ''}</span>
        <span className="admin-topline-actions">
          <Link to="/">Меню сайта</Link>
          {isAuthenticated && <button type="button" className="link-button" onClick={logout}>Выйти</button>}
        </span>
      </div>
      <RequireAdmin>
        <AdminPage />
      </RequireAdmin>
    </>
  );
}

function Routes() {
  const { path } = useRoute();
  if (path === '/cart') return <CartPage />;
  if (path === '/locations') return <LocationsPage />;
  if (path === '/login') return <LoginPage />;
  if (path === '/admin') return <AdminShell />;
  if (path === '/') return <MenuPage />;
  return <NotFound />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <RouterProvider>
          <main className="page">
            <Myheader />
            <Routes />
            <footer>
              Бодрый зёрнышко · Каждый день с 8:00 до 20:00 • <Link to="/locations">о компании</Link>
              {' · '}
              <Link to="/login">Вход для сотрудников</Link>
            </footer>
          </main>
        </RouterProvider>
      </CartProvider>
    </AuthProvider>
  );
}
