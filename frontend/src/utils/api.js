// API Configuration and utility functions
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

console.log('API Base URL:', API_BASE_URL);

// Request interceptor with auth token
export const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('authToken');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Token ${token}`;
    console.log('Token sent for request:', url);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle 401 Unauthorized - token is invalid or expired
      if (response.status === 401) {
        console.error('401 Unauthorized - removing token');
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        // Only redirect if we're not already on the login page
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      
      throw new Error(errorData.detail || errorData.error || `API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// API endpoints - matching Django DRF viewsets
export const API = {
  // Auth - using custom login endpoint
  login: (credentials) => {
    // Use email or username field - try email first
    const loginData = {
      username: credentials.email || credentials.username,
      password: credentials.password,
    };
    return fetch(`${API_BASE_URL}/users/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData),
    })
      .then(r => {
        if (!r.ok) {
          return r.json().then(errorData => {
            console.error('Login error response:', errorData);
            const errorMsg = errorData.error || errorData.detail || 'Invalid credentials';
            throw new Error(errorMsg);
          }).catch((err) => {
            if (err instanceof SyntaxError) {
              throw new Error('Login server error');
            }
            throw err;
          });
        }
        return r.json();
      })
      .catch(error => {
        console.error('Login error:', error);
        throw error;
      });
  },

  register: (data) => {
    // Ensure password_confirm is included for Django backend
    const registrationData = {
      ...data,
      password_confirm: data.password || data.confirmPassword,
    };
    
    return fetch(`${API_BASE_URL}/users/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationData),
    })
      .then(r => {
        if (!r.ok) {
          return r.json().then(errorData => {
            const errorMsg = errorData.detail || 
                           Object.values(errorData).flat().join(', ') ||
                           'Registration failed';
            throw new Error(errorMsg);
          });
        }
        return r.json();
      })
      .catch(error => {
        console.error('Registration error:', error);
        throw error;
      });
  },

  logout: () => fetchWithAuth('/users/logout/', { method: 'POST' }),
  getCurrentUser: () => fetchWithAuth('/users/me/'),
  updateProfile: (data) => fetchWithAuth('/users/me/', { method: 'PUT', body: JSON.stringify(data) }),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchWithAuth(`/products/?${query}`);
  },
  getProductById: (id) => fetchWithAuth(`/products/${id}/`),
  searchProducts: (query) => fetchWithAuth(`/products/?search=${query}`),
  getCategories: () => fetchWithAuth('/categories/'),
  getCategoryProducts: (categoryId) => fetchWithAuth(`/categories/${categoryId}/products/`),
  getProductReviews: (productId) => fetchWithAuth(`/products/${productId}/reviews/`),
  createReview: (productId, data) => fetchWithAuth(`/products/${productId}/reviews/`, { method: 'POST', body: JSON.stringify(data) }),

  // Cart
  getCart: () => fetchWithAuth('/cart/'),
  addToCart: (productId, quantity) => fetchWithAuth('/cart/', { method: 'POST', body: JSON.stringify({ product: productId, quantity }) }),
  updateCartItem: (cartItemId, quantity) => fetchWithAuth(`/cart/${cartItemId}/`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeFromCart: (cartItemId) => fetchWithAuth(`/cart/${cartItemId}/`, { method: 'DELETE' }),
  clearCart: () => fetchWithAuth('/cart/clear/', { method: 'POST' }),

  // Orders
  getOrders: () => fetchWithAuth('/orders/'),
  getOrderById: (orderId) => fetchWithAuth(`/orders/${orderId}/`),
  createOrder: (data) => fetchWithAuth('/orders/', { method: 'POST', body: JSON.stringify(data) }),
  updateOrder: (orderId, data) => fetchWithAuth(`/orders/${orderId}/`, { method: 'PUT', body: JSON.stringify(data) }),
  getOrderStatus: (orderId) => fetchWithAuth(`/orders/${orderId}/status/`),
  cancelOrder: (orderId) => fetchWithAuth(`/orders/${orderId}/cancel/`, { method: 'POST' }),

  // Payments
  initiatePayment: (orderId, data) => fetchWithAuth(`/payments/${orderId}/initiate/`, { method: 'POST', body: JSON.stringify(data) }),
  verifyPayment: (orderId, data) => fetchWithAuth(`/payments/${orderId}/verify/`, { method: 'POST', body: JSON.stringify(data) }),

  // Dashboard (Customer)
  getDashboardStats: () => fetchWithAuth('/dashboard/'),
  getOrderHistory: () => fetchWithAuth('/dashboard/orders/'),
  getWishlist: () => fetchWithAuth('/dashboard/wishlist/'),
  addToWishlist: (productId) => fetchWithAuth('/dashboard/wishlist/', { method: 'POST', body: JSON.stringify({ product_id: productId }) }),
  removeFromWishlist: (productId) => fetchWithAuth(`/dashboard/wishlist/${productId}/`, { method: 'DELETE' }),

  // Vendor Dashboard
  getVendorDashboard: () => fetchWithAuth('/vendors/dashboard/'),
  getVendorProducts: () => fetchWithAuth('/products/'),
  createProduct: (data) => fetchWithAuth('/products/', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (productSlug, data) => fetchWithAuth(`/products/${productSlug}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteProduct: (productSlug) => fetchWithAuth(`/products/${productSlug}/`, { method: 'DELETE' }),
  getVendorOrders: () => fetchWithAuth('/vendors/orders/'),
  updateOrderStatus: (orderId, status) => fetchWithAuth(`/vendors/orders/${orderId}/status/`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // File Upload Methods
  createProductWithFile: (formData) => {
    const authToken = localStorage.getItem('authToken');
    console.log('Token from localStorage:', authToken ? `${authToken.substring(0, 10)}...` : 'NOT FOUND');

    // Create a new FormData with main_image instead of image
    const submitData = new FormData();
    for (let [key, value] of formData.entries()) {
      if (key === 'image' && value instanceof File) {
        // Map image field to main_image for backend
        submitData.append('main_image', value);
      } else if (key === 'image') {
        // Skip non-File image values
        continue;
      } else {
        submitData.append(key, value);
      }
    }

    const headers = {};
    if (authToken) {
      headers['Authorization'] = `Token ${authToken}`;
      console.log('Authorization header set:', headers['Authorization'].substring(0, 20) + '...');
    } else {
      console.warn('No token found - request will be unauthorized');
    }

    console.log('Request to:', `${API_BASE_URL}/vendors/products/`);
    console.log('Headers:', headers);

    return fetch(`${API_BASE_URL}/products/`, {
      method: 'POST',
      headers: headers,
      body: submitData,
    })
      .then(r => {
        if (!r.ok) {
          return r.json().then(errorData => {
            console.error('Backend error details:', errorData);
            const messages = Object.entries(errorData)
              .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
              .join(' | ');
            throw new Error(messages || `Upload failed: ${r.status}`);
          }).catch(err => {
            console.error('Error parsing backend response:', err);
            throw new Error(`Upload failed: ${r.status}`);
          });
        }
        return r.json();
      })
      .catch(error => {
        console.error('Product upload error:', error);
        throw error;
      });
  },

  updateProductWithFile: (productSlug, formData) => {
    // Get token from localStorage
    const authToken = localStorage.getItem('authToken');
    
    // Create a new FormData with main_image instead of image
    const submitData = new FormData();
    for (let [key, value] of formData.entries()) {
      if (key === 'image' && value instanceof File) {
        // Map image field to main_image for backend
        submitData.append('main_image', value);
      } else if (key === 'image') {
        // Skip non-File image values
        continue;
      } else {
        submitData.append(key, value);
      }
    }
    
    const headers = {};
    if (authToken) {
      headers['Authorization'] = `Token ${authToken}`;
    }
    
    return fetch(`${API_BASE_URL}/products/${productSlug}/`, {
      method: 'PATCH',
      headers: headers,
      body: submitData,
    })
      .then(r => {
        if (!r.ok) {
          return r.json().then(errorData => {
            throw new Error(errorData.detail || errorData.error || `Update failed: ${r.status}`);
          }).catch(err => {
            if (err instanceof SyntaxError) {
              throw new Error('Update failed');
            }
            throw err;
          });
        }
        return r.json();
      })
      .catch(error => {
        console.error('Product update error:', error);
        throw error;
      });
  },

  // Categories (Admin)
  createCategory: (data) => fetchWithAuth('/categories/', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (categoryId, data) => fetchWithAuth(`/categories/${categoryId}/`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (categoryId) => fetchWithAuth(`/categories/${categoryId}/`, { method: 'DELETE' }),

  // Categories with file uploads
  createCategoryWithFile: (formData) => {
    const token = localStorage.getItem('authToken');
    const headers = {};
    
    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }
    
    return fetch(`${API_BASE_URL}/categories/`, {
      method: 'POST',
      headers,
      body: formData, // FormData is automatically multipart/form-data
    })
      .then(r => {
        if (!r.ok) {
          throw new Error(`API Error: ${r.status}`);
        }
        return r.json();
      })
      .catch(error => {
        console.error('Category creation error:', error);
        throw error;
      });
  },

  updateCategoryWithFile: (categoryId, formData) => {
    const token = localStorage.getItem('authToken');
    const headers = {};
    
    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }
    
    return fetch(`${API_BASE_URL}/categories/${categoryId}/`, {
      method: 'PUT',
      headers,
      body: formData, // FormData is automatically multipart/form-data
    })
      .then(r => {
        if (!r.ok) {
          throw new Error(`API Error: ${r.status}`);
        }
        return r.json();
      })
      .catch(error => {
        console.error('Category update error:', error);
        throw error;
      });
  },

  // Get root categories only (for hierarchical view)
  getRootCategories: () => fetchWithAuth('/categories/root_categories/'),
  
  // Get all categories (for parent selection dropdowns, etc.)
  getAllCategories: () => fetchWithAuth('/categories/'),
  
  // Get children of a specific category
  getCategoryChildren: (slug) => fetchWithAuth(`/categories/${slug}/children/`),
  
  // Smart search with aliases
  searchCategoriesSmartly: (query) => fetchWithAuth(`/categories/search_smart/?search=${query}`),

  // Admin Dashboard
  getAdminDashboard: () => fetchWithAuth('/admin/dashboard/'),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchWithAuth(`/admin/users/?${query}`);
  },
  updateUser: (userId, data) => fetchWithAuth(`/admin/users/${userId}/`, { method: 'PUT', body: JSON.stringify(data) }),
  getAllOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchWithAuth(`/admin/orders/?${query}`);
  },
  getReports: (type) => fetchWithAuth(`/admin/reports/${type}/`),
};

export default API;
