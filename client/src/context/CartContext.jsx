import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'ar');

  useEffect(() => {
    const stored = localStorage.getItem('cartItems');
    if (stored) setItems(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const addItem = (product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product === product._id);
      if (existing) {
        return prev.map((i) =>
          i.product === product._id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, {
        product: product._id,
        name: product.name,
        nameAr: product.nameAr,
        image: product.images?.[0] || '',
        price: product.price,
        qty,
        countInStock: product.countInStock,
      }];
    });
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.product !== id));
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) return removeItem(id);
    setItems((prev) =>
      prev.map((i) => (i.product === id ? { ...i, qty } : i))
    );
  };

  const clearCart = () => setItems([]);

  const itemsPrice = items.reduce((acc, i) => acc + i.price * i.qty, 0);
  const shippingPrice = itemsPrice >= 2000 ? 0 : 50;
  const totalPrice = itemsPrice + shippingPrice;

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  return (
    <CartContext.Provider value={{
      items, lang, addItem, removeItem, updateQty, clearCart,
      itemsPrice, shippingPrice, totalPrice, toggleLang,
    }}>
      {children}
    </CartContext.Provider>
  );
};
