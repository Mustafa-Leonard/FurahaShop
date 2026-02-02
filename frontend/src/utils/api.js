// utils/api.js
import axios from 'axios';
import { toast } from 'react-toastify';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Request interceptor - add token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    if (token) {
      // Django REST Framework uses 'Token' prefix, not 'Bearer'
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => {
    // You can add any response transformation here if needed
    return response;
  },
  (error) => {
    const originalRequest = error.config;
    
    // Handle network errors
    if (!error.response) {
      toast.error('Network error. Please check your internet connection.');
      return Promise.reject(error);
    }

    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        // Bad Request - show validation errors
        if (data.errors || data.error) {
          const errorMsg = Array.isArray(data.errors) 
            ? data.errors.join(', ') 
            : data.error || 'Invalid request';
          toast.error(errorMsg);
        }
        break;
        
      case 401:
        // Unauthorized - redirect to login
        localStorage.removeItem('authToken');
        localStorage.removeItem('token');
        toast.error('Session expired. Please login again.');
        
        // Only redirect if not already on login page
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
        break;
        
      case 403:
        // Forbidden - user doesn't have permission
        toast.error('You do not have permission to perform this action.');
        break;
        
      case 404:
        // Not Found - don't show toast for 404, handle in components
        break;
        
      case 429:
        // Too Many Requests - rate limiting
        toast.error('Too many requests. Please try again later.');
        break;
        
      case 500:
        // Internal Server Error
        toast.error('Server error. Please try again later.');
        break;
        
      default:
        // Other errors
        if (data.error) {
          toast.error(data.error);
        }
    }
    
    return Promise.reject(error);
  }
);

// Helper function to handle API errors gracefully
const handleApiError = (error, customMessage = null) => {
  console.error('API Error:', error);
  
  if (error.response?.data?.error) {
    return Promise.reject(new Error(error.response.data.error));
  }
  
  if (error.message === 'Network Error') {
    return Promise.reject(new Error('Unable to connect to server. Please check your internet connection.'));
  }
  
  if (customMessage) {
    return Promise.reject(new Error(customMessage));
  }
  
  return Promise.reject(new Error('An unexpected error occurred. Please try again.'));
};

const API = {
  // Authentication
  register: async (data) => {
    try {
      const response = await api.post('/users/register/', data);
      toast.success('Registration successful! Please login.');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Registration failed');
    }
  },
  
  login: async (data) => {
    try {
      const response = await api.post('/users/login/', data);
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        toast.success('Login successful!');
      }
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Invalid credentials');
    }
  },
  
  logout: async () => {
    try {
      const response = await api.post('/users/logout/');
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      toast.success('Logged out successfully');
      return response.data;
    } catch (error) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      return handleApiError(error, 'Logout failed');
    }
  },
  
  getCurrentUser: async () => {
    try {
      const response = await api.get('/users/me/');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to fetch user profile');
    }
  },
  
  updateProfile: async (userId, data) => {
    try {
      const response = await api.put(`/users/${userId}/update_profile/`, data);
      toast.success('Profile updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update profile');
    }
  },
  
  // Products
  getProducts: async (params = {}) => {
    try {
      const response = await api.get('/products/', { params });
      return response.data;
    } catch (error) {
      // Don't throw for empty results, just return empty array
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch products');
    }
  },
  
  getProduct: async (slugOrId) => {
    try {
      const response = await api.get(`/products/${slugOrId}/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Product not found');
    }
  },
  
  getProductById: async (id) => API.getProduct(id), // Alias for getProduct
  
  getProductReviews: async (productId) => {
    try {
      const response = await api.get(`/products/${productId}/reviews/`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch reviews');
    }
  },
  
  createProduct: async (data) => {
    try {
      const response = await api.post('/products/', data);
      toast.success('Product created successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to create product');
    }
  },
  
  updateProduct: async (slug, data) => {
    try {
      const response = await api.put(`/products/${slug}/`, data);
      toast.success('Product updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update product');
    }
  },
  
  deleteProduct: async (slug) => {
    try {
      const response = await api.delete(`/products/${slug}/`);
      toast.success('Product deleted successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to delete product');
    }
  },
  
  getFeaturedProducts: async () => {
    try {
      const response = await api.get('/products/featured/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch featured products');
    }
  },
  
  getBestsellers: async () => {
    try {
      const response = await api.get('/products/bestsellers/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch bestsellers');
    }
  },
  
  getTopRated: async () => {
    try {
      const response = await api.get('/products/top_rated/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch top rated products');
    }
  },
  
  // Categories
  getAllCategories: async () => {
    try {
      const response = await api.get('/categories/');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to fetch categories');
    }
  },
  
  getCategories: async () => API.getAllCategories(), // Alias
  
  getCategory: async (slug) => {
    try {
      const response = await api.get(`/categories/${slug}/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Category not found');
    }
  },
  
  createCategory: async (data) => {
    try {
      const response = await api.post('/categories/', data);
      toast.success('Category created successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to create category');
    }
  },
  
  updateCategory: async (slug, data) => {
    try {
      const response = await api.put(`/categories/${slug}/`, data);
      toast.success('Category updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update category');
    }
  },
  
  deleteCategory: async (slug) => {
    try {
      const response = await api.delete(`/categories/${slug}/`);
      toast.success('Category deleted successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to delete category');
    }
  },
  
  getRootCategories: async () => {
    try {
      const response = await api.get('/categories/root_categories/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch root categories');
    }
  },
  
  getCategoryChildren: async (slug) => {
    try {
      const response = await api.get(`/categories/${slug}/children/`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch category children');
    }
  },
  
  getCategoryProducts: async (slug) => {
    try {
      const response = await api.get(`/categories/${slug}/products/`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch category products');
    }
  },
  
  // Cart Operations (Updated to match CartContext)
  getCart: async () => {
    try {
      const response = await api.get('/cart/get_cart/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null; // Cart doesn't exist yet
      }
      return handleApiError(error, 'Failed to fetch cart');
    }
  },
  
  addToCart: async (productId, quantity = 1) => {
    try {
      const response = await api.post('/cart/add_item/', { 
        product_id: productId, 
        quantity: quantity 
      });
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to add item to cart');
    }
  },
  
  removeFromCart: async (cartItemId) => {
    try {
      const response = await api.post('/cart/remove_item/', { 
        cart_item_id: cartItemId 
      });
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to remove item from cart');
    }
  },
  
  updateCartItem: async (cartItemId, quantity) => {
    try {
      const response = await api.post('/cart/update_item/', { 
        cart_item_id: cartItemId, 
        quantity: quantity 
      });
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update cart item');
    }
  },
  
  clearCart: async () => {
    try {
      const response = await api.post('/cart/clear_cart/');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to clear cart');
    }
  },
  
  // Orders
  getOrders: async (params = {}) => {
    try {
      const response = await api.get('/orders/', { params });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch orders');
    }
  },
  
  getAllOrders: async (params) => API.getOrders(params), // Alias
  
  getOrder: async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Order not found');
    }
  },
  
  getOrderById: async (orderId) => API.getOrder(orderId), // Alias
  
  createOrder: async (data) => {
    try {
      const response = await api.post('/orders/', data);
      toast.success('Order created successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to create order');
    }
  },
  
  updateOrder: async (orderId, data) => {
    try {
      const response = await api.put(`/orders/${orderId}/`, data);
      toast.success('Order updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update order');
    }
  },
  
  cancelOrder: async (orderId) => {
    try {
      const response = await api.post(`/orders/${orderId}/cancel_order/`);
      toast.success('Order cancelled successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to cancel order');
    }
  },
  
  getMyOrders: async () => {
    try {
      const response = await api.get('/orders/my_orders/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch your orders');
    }
  },
  
  getOrderHistory: async () => API.getMyOrders(), // Alias
  
  // Reviews
  getReviews: async (params = {}) => {
    try {
      const response = await api.get('/reviews/', { params });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch reviews');
    }
  },
  
  getReview: async (reviewId) => {
    try {
      const response = await api.get(`/reviews/${reviewId}/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Review not found');
    }
  },
  
  createReview: async (data) => {
    try {
      const response = await api.post('/reviews/', data);
      toast.success('Review submitted successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to submit review');
    }
  },
  
  updateReview: async (reviewId, data) => {
    try {
      const response = await api.put(`/reviews/${reviewId}/`, data);
      toast.success('Review updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update review');
    }
  },
  
  deleteReview: async (reviewId) => {
    try {
      const response = await api.delete(`/reviews/${reviewId}/`);
      toast.success('Review deleted successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to delete review');
    }
  },
  
  markReviewHelpful: async (reviewId) => {
    try {
      const response = await api.post(`/reviews/${reviewId}/mark_helpful/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to mark review as helpful');
    }
  },
  
  markReviewUnhelpful: async (reviewId) => {
    try {
      const response = await api.post(`/reviews/${reviewId}/mark_unhelpful/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to mark review as unhelpful');
    }
  },
  
  // Review Replies
  getReviewReplies: async (params = {}) => {
    try {
      const response = await api.get('/review-replies/', { params });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch review replies');
    }
  },
  
  createReviewReply: async (data) => {
    try {
      const response = await api.post('/review-replies/', data);
      toast.success('Reply submitted successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to submit reply');
    }
  },
  
  updateReviewReply: async (replyId, data) => {
    try {
      const response = await api.put(`/review-replies/${replyId}/`, data);
      toast.success('Reply updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update reply');
    }
  },
  
  deleteReviewReply: async (replyId) => {
    try {
      const response = await api.delete(`/review-replies/${replyId}/`);
      toast.success('Reply deleted successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to delete reply');
    }
  },
  
  // Vendors
  getVendors: async (params = {}) => {
    try {
      const response = await api.get('/vendors/', { params });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch vendors');
    }
  },
  
  getVendor: async (vendorId) => {
    try {
      const response = await api.get(`/vendors/${vendorId}/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Vendor not found');
    }
  },
  
  getMyVendor: async () => {
    try {
      const response = await api.get('/vendors/my_vendor/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      return handleApiError(error, 'Failed to fetch vendor profile');
    }
  },
  
  createVendor: async (data) => {
    try {
      const response = await api.post('/vendors/', data);
      toast.success('Vendor profile created successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to create vendor profile');
    }
  },
  
  updateVendor: async (vendorId, data) => {
    try {
      const response = await api.put(`/vendors/${vendorId}/`, data);
      toast.success('Vendor profile updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update vendor profile');
    }
  },
  
  getVendorProducts: async (vendorId) => {
    try {
      const response = await api.get(`/vendors/${vendorId}/products/`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch vendor products');
    }
  },
  
  getVendorStatistics: async (vendorId) => {
    try {
      const response = await api.get(`/vendors/${vendorId}/statistics/`);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to fetch vendor statistics');
    }
  },
  
  // Dashboard
  getVendorDashboard: async () => {
    try {
      const response = await api.get('/dashboard/vendor_dashboard/');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to fetch vendor dashboard');
    }
  },
  
  getAdminDashboard: async () => {
    try {
      const response = await api.get('/dashboard/admin_dashboard/');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to fetch admin dashboard');
    }
  },
  
  getCustomerDashboard: async () => {
    try {
      const response = await api.get('/dashboard/customer_dashboard/');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to fetch dashboard');
    }
  },
  
  getDashboardStats: async () => API.getCustomerDashboard(), // Alias
  
  getActivityLogs: async (params = {}) => {
    try {
      const response = await api.get('/activity-logs/', { params });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return { results: [] };
      }
      return handleApiError(error, 'Failed to fetch activity logs');
    }
  },
  
  // File Upload Methods
  createProductWithFile: async (formData, onUploadProgress) => {
    try {
      const response = await api.post('/products/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      });
      toast.success('Product created successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to create product');
    }
  },
  
  updateProductWithFile: async (slug, formData, onUploadProgress) => {
    try {
      const response = await api.put(`/products/${slug}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      });
      toast.success('Product updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update product');
    }
  },
  
  createCategoryWithFile: async (formData, onUploadProgress) => {
    try {
      const response = await api.post('/categories/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      });
      toast.success('Category created successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to create category');
    }
  },
  
  updateCategoryWithFile: async (slug, formData, onUploadProgress) => {
    try {
      const response = await api.put(`/categories/${slug}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      });
      toast.success('Category updated successfully');
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Failed to update category');
    }
  },
  
  // Utility method for making custom requests
  request: async (config) => {
    try {
      const response = await api(config);
      return response.data;
    } catch (error) {
      return handleApiError(error, 'Request failed');
    }
  }
};

export default API;