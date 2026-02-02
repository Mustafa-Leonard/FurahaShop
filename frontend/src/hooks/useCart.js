import { useContext } from 'react';
import { CartContext } from '../context/CartContext.jsx';

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    // Return default values instead of throwing error for better UX
    return {
      cart: null,
      loading: false,
      error: null,
      totalItems: 0,
      totalPrice: 0,
      addToCart: async () => {},
      removeFromCart: async () => {},
      updateQuantity: async () => {},
      clearCart: async () => {},
      fetchCart: async () => {},
    };
  }
  return context;
};
