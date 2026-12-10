import { Link } from '../router/router.jsx';
import { useCart } from '../../../context/cartStore';
import { useAuth } from '../../../context/authStore';
import { formatPrice } from '../../../utils/format';

export default function MyHeader() {
  const { totalCount, totalPrice } = useCart();
  const { isAuthenticated } = useAuth();

  return (
    <header className="header">
      <Link className="logo" to="/">Бодрый зёрнышко</Link>
      <nav className="header-nav">
        <Link to="/">Меню</Link>
        {isAuthenticated && <Link to="/admin">Админка</Link>}
        <Link className="cart-link" to="/cart">
          <span>Корзина</span>
          <span className="cart-badge" aria-label="Товаров в корзине">{totalCount}</span>
          {totalCount > 0 && <span className="cart-sum">{formatPrice(totalPrice)}</span>}
        </Link>
      </nav>
    </header>
  );
}
