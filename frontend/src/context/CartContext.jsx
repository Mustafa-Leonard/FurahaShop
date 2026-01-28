import React, { useState, useEffect, createContext } from 'react';
import API from '../utils/api';
import { useAuth } from '../hooks/useAuth'; // Import useAuth

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const localData = localStorage.getItem('cart');
      return localData ? JSON.parse(localData) : null;
    } catch (error) {
      console.error("Could not parse cart from localStorage", error);
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useAuth(); // Get user and isAuthenticated from useAuth

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save cart to localStorage", error);
    }
  }, [cart]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const cartData = await API.getCart();
      setCart(cartData);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]); // Re-fetch cart when authentication status changes

  useEffect(() => {
    let ws = null;
    if (isAuthenticated && user) {
      // Assuming a token is stored in localStorage after login
      const token = localStorage.getItem('token');
      const wsUrl = `ws://localhost:8000/ws/cart/?token=${token}`; // Pass token as query parameter
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Cart WebSocket Connected');
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'cart_update') {
          setCart(data.message);
        }
      };

      ws.onerror = (err) => {
        console.error('Cart WebSocket Error:', err);
      };

      ws.onclose = () => {
        console.log('Cart WebSocket Disconnected');
      };
    }

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [isAuthenticated, user]); // Reconnect WebSocket if auth status or user changes

  const addToCart = async (productId, quantity = 1) => {
    try {
      setError(null);
      const updatedCart = await API.addToCart(productId, quantity);
      setCart(updatedCart);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      setError(null);
      const updatedCart = await API.removeFromCart(cartItemId);
      setCart(updatedCart);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      setError(null);
      const updatedCart = await API.updateCartItem(cartItemId, quantity);
      setCart(updatedCart);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const clearCart = async () => {
    try {
      setError(null);
      await API.clearCart();
      setCart(null);
      localStorage.removeItem('cart');
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const totalItems = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const totalPrice = cart?.total_price || 0;

  return (
    <CartContext.Provider value={{
      cart,
      loading,
      error,
      totalItems,
      totalPrice,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      fetchCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};
