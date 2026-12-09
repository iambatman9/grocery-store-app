import { createContext, useContext, useEffect, useState } from 'react';
import { MAX_QUANTITY } from '../../shared/settings.js';
import { loadCart, saveCart } from '../utils/storage.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }
    const timer = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  function addItem(product, quantity = 1) {
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QUANTITY) }
            : item
        );
      }
      return [...current, { product, quantity: Math.min(quantity, MAX_QUANTITY) }];
    });
    setNotice({ id: Date.now(), text: `${product.name} added to your cart` });
  }

  function addItems(list) {
    setItems((current) => {
      let next = [...current];
      for (const { product, quantity } of list) {
        const existing = next.find((item) => item.product.id === product.id);
        if (existing) {
          next = next.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QUANTITY) }
              : item
          );
        } else {
          next.push({ product, quantity: Math.min(quantity, MAX_QUANTITY) });
        }
      }
      return next;
    });
    setNotice({ id: Date.now(), text: 'Items added to your cart' });
  }

  function updateQuantity(productId, quantity) {
    setItems((current) =>
      current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, Math.min(quantity, MAX_QUANTITY)) }
          : item
      )
    );
  }

  function removeItem(productId) {
    setItems((current) => current.filter((item) => item.product.id !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  function quantityOf(productId) {
    return items.find((item) => item.product.id === productId)?.quantity || 0;
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price_cents * item.quantity, 0);

  const value = {
    items,
    itemCount,
    subtotal,
    notice,
    addItem,
    addItems,
    updateQuantity,
    removeItem,
    clearCart,
    quantityOf,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
