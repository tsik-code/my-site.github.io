import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { CartContext } from './cartStore';

const STORAGE_KEY = 'boddryzernyshko.cart.v1';

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.id != null && Number(item.price) >= 0)
      .map((item) => ({
        id: String(item.id),
        name: String(item.name ?? 'Товар'),
        price: Number(item.price ?? 0),
        image: item.image ?? '',
        qty: Math.max(1, Math.min(99, Math.floor(Number(item.qty) || 1))),
      }));
  } catch {
    return [];
  }
}

function writeStorage(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // хранилище может быть недоступно — корзина продолжит работать в памяти
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.find((item) => item.id === action.item.id);
      if (existing) {
        return state.map((item) => item.id === action.item.id
          ? { ...item, qty: Math.min(99, item.qty + action.qty) }
          : item);
      }
      return [...state, { ...action.item, qty: action.qty }];
    }
    case 'setQty':
      return state.map((item) => item.id === action.id
        ? { ...item, qty: Math.max(1, Math.min(99, action.qty)) }
        : item);
    case 'remove':
      return state.filter((item) => item.id !== action.id);
    case 'clear':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, readStorage);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    writeStorage(items);
  }, [items]);

  const addItem = useCallback((product, qty = 1) => {
    dispatch({
      type: 'add',
      qty: Math.max(1, Math.min(99, Math.floor(Number(qty) || 1))),
      item: {
        id: String(product.id),
        name: product.name,
        price: Number(product.price ?? 0),
        image: product.image ?? '',
      },
    });
  }, []);

  const setQty = useCallback((id, qty) => dispatch({ type: 'setQty', id, qty }), []);
  const increment = useCallback((id) => {
    const current = items.find((item) => item.id === id);
    if (current) dispatch({ type: 'setQty', id, qty: current.qty + 1 });
  }, [items]);
  const decrement = useCallback((id) => {
    const current = items.find((item) => item.id === id);
    if (current) dispatch({ type: 'setQty', id, qty: current.qty - 1 });
  }, [items]);
  const removeItem = useCallback((id) => dispatch({ type: 'remove', id }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  const value = useMemo(() => {
    const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    return { items, totalCount, totalPrice, addItem, setQty, increment, decrement, removeItem, clear };
  }, [items, addItem, setQty, increment, decrement, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}


