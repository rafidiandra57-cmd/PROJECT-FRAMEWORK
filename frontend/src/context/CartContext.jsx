import { useState, useEffect } from 'react';
import { CartContext } from './ContextContainer';
import toast from 'react-hot-toast';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem('carimakan_cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Simpan ke localStorage setiap kali cart berubah
  useEffect(() => {
    localStorage.setItem('carimakan_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Tambah item ke keranjang
  const addToCart = (food, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === food.id);
      if (existing) {
        toast.success(`Jumlah ${food.name} diperbarui!`);
        return prev.map(item =>
          item.id === food.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      toast.success(`${food.name} ditambahkan ke keranjang! `);
      return [...prev, { ...food, quantity }];
    });
  };

  // Hapus item dari keranjang
  const removeFromCart = (foodId) => {
    setCartItems(prev => {
      const item = prev.find(i => i.id === foodId);
      if (item) toast(`${item.name} dihapus dari keranjang`, { icon: '' });
      return prev.filter(item => item.id !== foodId);
    });
  };

  // Update jumlah item
  const updateQuantity = (foodId, newQty) => {
    if (newQty < 1) {
      removeFromCart(foodId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.id === foodId ? { ...item, quantity: newQty } : item
      )
    );
  };

  // Kosongkan keranjang
  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('carimakan_cart');
  };

  // Hitung total harga (price bisa berupa string "25.000" atau number)
  const getTotal = () => {
    return cartItems.reduce((acc, item) => {
      const priceNum = typeof item.price === 'string'
        ? parseInt(item.price.replace(/\./g, ''), 10)
        : Number(item.price);
      return acc + priceNum * item.quantity;
    }, 0);
  };

  // Total jumlah item
  const getTotalItems = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotal,
      getTotalItems,
    }}>
      {children}
    </CartContext.Provider>
  );
};
