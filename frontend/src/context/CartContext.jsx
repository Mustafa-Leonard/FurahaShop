import React, { useState, useEffect, createContext, useCallback, useContext, useMemo } from 'react';
import API from '../utils/api';
import { AuthContext } from './AuthContext.jsx';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Safely get auth context
  const authContext = useContext(AuthContext);
  const user = authContext?.user || null;
  const isAuthenticated = authContext?.isAuthenticated || false;

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const cartData = await API.getCart();
      setCart(cartData);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load cart');
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    let ws = null;
    let reconnectInterval = null;

    const connect = () => {
      if (!isAuthenticated || !user) return;

      const token = localStorage.getItem('authToken') || localStorage.getItem('token');
      if (!token) return;

      const wsUrl = `ws://localhost:8000/ws/cart/?token=${token}`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Cart WebSocket Connected');
        if (reconnectInterval) {
          clearInterval(reconnectInterval);
          reconnectInterval = null;
        }
      };

      ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === 'cart_update') {
              setCart(data.message);
            }
        } catch(e) {
            console.error('Error parsing websocket message', e)
        }
      };

      ws.onerror = (err) => {
        console.error('Cart WebSocket Error:', err);
        ws.close();
      };

      ws.onclose = () => {
        console.log('Cart WebSocket Disconnected. Attempting to reconnect...');
        if (!reconnectInterval) {
          reconnectInterval = setInterval(() => {
            connect();
          }, 5000);
        }
      };
    };

    connect();

    return () => {
      if (ws) {
        ws.close();
      }
      if (reconnectInterval) {
        clearInterval(reconnectInterval);
      }
    };
  }, [isAuthenticated, user]);

  const performCartUpdate = async (updateAction) => {
    if (!isAuthenticated) {
      setError("User is not authenticated. Please login to continue.");
      throw new Error("User is not authenticated");
    }
    try {
      setError(null);
      setLoading(true);
      const updatedCart = await updateAction();
      setCart(updatedCart);
      return updatedCart;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to update cart';
      setError(errorMsg);
      // Refetch cart on error to ensure consistency
      if (isAuthenticated) {
        await fetchCart();
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    await performCartUpdate(() => API.addToCart(productId, quantity));
  };

  const removeFromCart = async (cartItemId) => {
    await performCartUpdate(() => API.removeFromCart(cartItemId));
  };

  const updateQuantity = async (cartItemId, quantity) => {
    await performCartUpdate(() => API.updateCartItem(cartItemId, quantity));
  };

  const clearCart = async () => {
    await performCartUpdate(() => API.clearCart());
  };

  // Calculate total items - handle both direct items array and nested structure
  const totalItems = useMemo(() => {
    if (!cart) return 0;
    if (cart.items && Array.isArray(cart.items)) {
      return cart.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    }
    if (cart.total_items !== undefined) {
      return cart.total_items;
    }
    return 0;
  }, [cart]);

  // Calculate total price
  const totalPrice = useMemo(() => {
    if (!cart) return 0;
    if (cart.total_price !== undefined) {
      return parseFloat(cart.total_price) || 0;
    }
    // Calculate from items if total_price not available
    if (cart.items && Array.isArray(cart.items)) {
      return cart.items.reduce((sum, item) => {
        const itemPrice = parseFloat(item.price_at_addition || 0);
        const itemQuantity = item.quantity || 0;
        return sum + (itemPrice * itemQuantity);
      }, 0);
    }
    return 0;
  }, [cart]);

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
