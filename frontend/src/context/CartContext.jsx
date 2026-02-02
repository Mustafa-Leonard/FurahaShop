// context/CartContext.jsx
import React, { useState, useEffect, createContext, useCallback, useContext, useMemo } from 'react';
import API from '../utils/api';
import { AuthContext } from './AuthContext.jsx';
import { toast } from 'react-toastify';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [processingItems, setProcessingItems] = useState(new Set());
  
  // Safely get auth context
  const authContext = useContext(AuthContext);
  const user = authContext?.user || null;
  const isAuthenticated = authContext?.isAuthenticated || false;

  const fetchCart = useCallback(async (silent = false) => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    
    try {
      if (!silent) setLoading(true);
      setError(null);
      const cartData = await API.getCart();
      setCart(cartData);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Failed to load cart';
      setError(errorMsg);
      
      if (!silent) {
        toast.error(errorMsg);
      }
      setCart(null);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isAuthenticated]);

  // Initial fetch and refetch when auth changes
  useEffect(() => {
    fetchCart(true); // Silent initial fetch
  }, [fetchCart]);

  // WebSocket for real-time updates
  useEffect(() => {
    let ws = null;
    let reconnectTimeout = null;
    let reconnectAttempts = 0;
    const MAX_RECONNECT_ATTEMPTS = 5;

    const connectWebSocket = () => {
      if (!isAuthenticated || !user) {
        if (ws) {
          ws.close();
        }
        return;
      }

      const token = localStorage.getItem('authToken') || localStorage.getItem('token');
      if (!token) return;

      try {
        const wsUrl = `ws://localhost:8000/ws/cart/?token=${token}`;
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('Cart WebSocket Connected');
          reconnectAttempts = 0;
          if (reconnectTimeout) {
            clearTimeout(reconnectTimeout);
          }
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'cart_update') {
              setCart(data.message);
            } else if (data.type === 'cart_error') {
              toast.error(data.message || 'Cart update failed');
            }
          } catch(e) {
            console.error('Error parsing websocket message', e);
          }
        };

        ws.onerror = (error) => {
          console.error('Cart WebSocket Error:', error);
        };

        ws.onclose = (event) => {
          console.log('Cart WebSocket Disconnected:', event.code, event.reason);
          
          // Don't reconnect if closed normally or auth failed
          if (event.code === 1000 || event.code === 4001) {
            return;
          }

          // Exponential backoff for reconnection
          if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
            const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
            reconnectTimeout = setTimeout(() => {
              reconnectAttempts++;
              console.log(`Reconnection attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS}`);
              connectWebSocket();
            }, delay);
          }
        };
      } catch (error) {
        console.error('Failed to create WebSocket:', error);
      }
    };

    connectWebSocket();

    return () => {
      if (ws) {
        ws.close(1000, 'Component unmounting');
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, [isAuthenticated, user]);

  const addToCart = async (productId, productName, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      throw new Error('Not authenticated');
    }

    setProcessingItems(prev => new Set(prev).add(productId));
    
    try {
      await API.addToCart(productId, quantity);
      await fetchCart(true); // Silent refresh
      toast.success(`Added ${productName} to cart!`);
      return true;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to add item to cart';
      toast.error(errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setProcessingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const removeFromCart = async (cartItemId, productName) => {
    if (!isAuthenticated) {
      toast.error('Please login to modify cart');
      return;
    }

    setProcessingItems(prev => new Set(prev).add(cartItemId));
    
    try {
      await API.removeFromCart(cartItemId);
      await fetchCart(true); // Silent refresh
      toast.success(`Removed ${productName} from cart`);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to remove item';
      toast.error(errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setProcessingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(cartItemId);
        return newSet;
      });
    }
  };

  const updateQuantity = async (cartItemId, quantity, productName) => {
    if (!isAuthenticated) {
      toast.error('Please login to modify cart');
      return;
    }

    setProcessingItems(prev => new Set(prev).add(cartItemId));
    
    try {
      await API.updateCartItem(cartItemId, quantity);
      await fetchCart(true); // Silent refresh
      
      if (quantity === 0) {
        toast.success(`Removed ${productName} from cart`);
      } else {
        toast.info(`Updated ${productName} quantity to ${quantity}`);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to update quantity';
      toast.error(errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setProcessingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(cartItemId);
        return newSet;
      });
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to modify cart');
      return;
    }

    try {
      setLoading(true);
      await API.clearCart();
      setCart(null);
      toast.success('Cart cleared successfully');
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to clear cart';
      toast.error(errorMsg);
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Calculate total items
  const totalItems = useMemo(() => {
    if (!cart) return 0;
    
    // Try different possible structures
    if (cart.items && Array.isArray(cart.items)) {
      return cart.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    }
    
    if (cart.cart_items && Array.isArray(cart.cart_items)) {
      return cart.cart_items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    }
    
    if (cart.total_items !== undefined) {
      return cart.total_items;
    }
    
    return 0;
  }, [cart]);

  // Calculate total price
  const totalPrice = useMemo(() => {
    if (!cart) return 0;
    
    // Try different possible structures
    if (cart.total_price !== undefined) {
      return parseFloat(cart.total_price) || 0;
    }
    
    if (cart.items && Array.isArray(cart.items)) {
      return cart.items.reduce((sum, item) => {
        const price = parseFloat(item.price_at_addition || item.price || 0);
        const quantity = item.quantity || 1;
        return sum + (price * quantity);
      }, 0);
    }
    
    if (cart.cart_items && Array.isArray(cart.cart_items)) {
      return cart.cart_items.reduce((sum, item) => {
        const price = parseFloat(item.price_at_addition || item.price || 0);
        const quantity = item.quantity || 1;
        return sum + (price * quantity);
      }, 0);
    }
    
    return 0;
  }, [cart]);

  // Check if an item is being processed
  const isProcessing = (itemId) => {
    return processingItems.has(itemId);
  };

  // Get cart item by product ID
  const getCartItem = (productId) => {
    if (!cart) return null;
    
    const items = cart.items || cart.cart_items || [];
    return items.find(item => 
      item.product?.id === productId || 
      item.product_id === productId ||
      item.product === productId
    );
  };

  // Check if product is in cart
  const isInCart = (productId) => {
    return !!getCartItem(productId);
  };

  // Get quantity of a product in cart
  const getProductQuantity = (productId) => {
    const item = getCartItem(productId);
    return item ? item.quantity : 0;
  };

  const value = {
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
    isProcessing,
    isInCart,
    getProductQuantity,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook for using cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};