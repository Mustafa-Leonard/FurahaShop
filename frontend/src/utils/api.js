import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');
  if (token) {
    // Django REST Framework uses 'Token' prefix, not 'Bearer'
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Response interceptor - handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default {
  // Authentication
  register: (data) => api.post('/users/register/', data).then((res) => res.data),
  login: (data) => {
    // Support both email and username login
    const loginData = data.email ? { username: data.email, password: data.password } : data;
    return api.post('/users/login/', loginData).then((res) => res.data);
  },
  logout: () => api.post('/users/logout/').then((res) => res.data),
  getCurrentUser: () => api.get('/users/me/').then((res) => res.data),
  updateProfile: (userId, data) => api.put(`/users/${userId}/update_profile/`, data).then((res) => res.data),
  
  // Products
  getProducts: (params) => api.get('/products/', { params }).then((res) => res.data),
  getProduct: (slug) => api.get(`/products/${slug}/`).then((res) => res.data),
  getProductById: (id) => api.get(`/products/${id}/`).then((res) => res.data), // Alias for getProduct
  getProductReviews: (productId) => api.get(`/products/${productId}/reviews/`).then((res) => res.data),
  createProduct: (data) => api.post('/products/', data).then((res) => res.data),
  updateProduct: (slug, data) => api.put(`/products/${slug}/`, data).then((res) => res.data),
  deleteProduct: (slug) => api.delete(`/products/${slug}/`).then((res) => res.data),
  getFeaturedProducts: () => api.get('/products/featured/').then((res) => res.data),
  getBestsellers: () => api.get('/products/bestsellers/').then((res) => res.data),
  getTopRated: () => api.get('/products/top_rated/').then((res) => res.data),
  
  // Categories
  getAllCategories: () => api.get('/categories/').then((res) => res.data),
  getCategories: () => api.get('/categories/').then((res) => res.data), // Alias for getAllCategories
  getCategory: (slug) => api.get(`/categories/${slug}/`).then((res) => res.data),
  createCategory: (data) => api.post('/categories/', data).then((res) => res.data),
  updateCategory: (slug, data) => api.put(`/categories/${slug}/`, data).then((res) => res.data),
  deleteCategory: (slug) => api.delete(`/categories/${slug}/`).then((res) => res.data),
  getRootCategories: () => api.get('/categories/root_categories/').then((res) => res.data),
  getCategoryChildren: (slug) => api.get(`/categories/${slug}/children/`).then((res) => res.data),
  getCategoryProducts: (slug) => api.get(`/categories/${slug}/products/`).then((res) => res.data),
  
  // Cart
  getCart: () => api.get('/cart/get_cart/').then((res) => res.data),
  addToCart: (productId, quantity) => api.post('/cart/add_item/', { product_id: productId, quantity }).then((res) => res.data),
  removeFromCart: (cartItemId) => api.post('/cart/remove_item/', { cart_item_id: cartItemId }).then((res) => res.data),
  updateCartItem: (cartItemId, quantity) => api.post('/cart/update_item/', { cart_item_id: cartItemId, quantity }).then((res) => res.data),
  clearCart: () => api.post('/cart/clear_cart/').then((res) => res.data),
  
  // Orders
  getOrders: (params) => api.get('/orders/', { params }).then((res) => res.data),
  getAllOrders: (params) => api.get('/orders/', { params }).then((res) => res.data), // Alias for getOrders
  getOrder: (orderId) => api.get(`/orders/${orderId}/`).then((res) => res.data),
  getOrderById: (orderId) => api.get(`/orders/${orderId}/`).then((res) => res.data), // Alias for getOrder
  createOrder: (data) => api.post('/orders/', data).then((res) => res.data),
  updateOrder: (orderId, data) => api.put(`/orders/${orderId}/`, data).then((res) => res.data),
  cancelOrder: (orderId) => api.post(`/orders/${orderId}/cancel_order/`).then((res) => res.data),
  getMyOrders: () => api.get('/orders/my_orders/').then((res) => res.data),
  getOrderHistory: () => api.get('/orders/my_orders/').then((res) => res.data), // Alias for getMyOrders
  
  // Reviews
  getReviews: (params) => api.get('/reviews/', { params }).then((res) => res.data),
  getReview: (reviewId) => api.get(`/reviews/${reviewId}/`).then((res) => res.data),
  createReview: (data) => api.post('/reviews/', data).then((res) => res.data),
  updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}/`, data).then((res) => res.data),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}/`).then((res) => res.data),
  markReviewHelpful: (reviewId) => api.post(`/reviews/${reviewId}/mark_helpful/`).then((res) => res.data),
  markReviewUnhelpful: (reviewId) => api.post(`/reviews/${reviewId}/mark_unhelpful/`).then((res) => res.data),
  
  // Review Replies
  getReviewReplies: (params) => api.get('/review-replies/', { params }).then((res) => res.data),
  createReviewReply: (data) => api.post('/review-replies/', data).then((res) => res.data),
  updateReviewReply: (replyId, data) => api.put(`/review-replies/${replyId}/`, data).then((res) => res.data),
  deleteReviewReply: (replyId) => api.delete(`/review-replies/${replyId}/`).then((res) => res.data),
  
  // Vendors
  getVendors: (params) => api.get('/vendors/', { params }).then((res) => res.data),
  getVendor: (vendorId) => api.get(`/vendors/${vendorId}/`).then((res) => res.data),
  getMyVendor: () => api.get('/vendors/my_vendor/').then((res) => res.data),
  createVendor: (data) => api.post('/vendors/', data).then((res) => res.data),
  updateVendor: (vendorId, data) => api.put(`/vendors/${vendorId}/`, data).then((res) => res.data),
  getVendorProducts: (vendorId) => api.get(`/vendors/${vendorId}/products/`).then((res) => res.data),
  getVendorStatistics: (vendorId) => api.get(`/vendors/${vendorId}/statistics/`).then((res) => res.data),
  
  // Payments
  getPayments: (params) => api.get('/payments/', { params }).then((res) => res.data),
  getPayment: (paymentId) => api.get(`/payments/${paymentId}/`).then((res) => res.data),
  initiatePayment: (data) => api.post('/payments/initiate_payment/', data).then((res) => res.data),
  confirmPayment: (paymentId) => api.post(`/payments/${paymentId}/confirm_payment/`).then((res) => res.data),
  refundPayment: (paymentId) => api.post(`/payments/${paymentId}/refund_payment/`).then((res) => res.data),
  getPaymentMethods: () => api.get('/payment-methods/').then((res) => res.data),
  
  // Dashboard
  getVendorDashboard: () => api.get('/dashboard/vendor_dashboard/').then((res) => res.data),
  getAdminDashboard: () => api.get('/dashboard/admin_dashboard/').then((res) => res.data),
  getCustomerDashboard: () => api.get('/dashboard/customer_dashboard/').then((res) => res.data),
  getDashboardStats: () => api.get('/dashboard/customer_dashboard/').then((res) => res.data), // Alias for getCustomerDashboard
  getActivityLogs: (params) => api.get('/activity-logs/', { params }).then((res) => res.data),
  
  // Wishlist (placeholder - implement if backend supports it)
  getWishlist: () => Promise.resolve({ results: [] }), // TODO: Implement when backend supports wishlist
  
  // Vendor specific
  getVendorProducts: () => {
    // Get current user's vendor profile and then their products
    return api.get('/vendors/my_vendor/').then((vendor) => {
      return api.get(`/vendors/${vendor.vendor_id}/products/`).then((res) => res.data);
    });
  },
  getVendorOrders: () => {
    // Get orders that contain items from the vendor's products
    return api.get('/orders/my_orders/').then((res) => res.data);
  },
  
  // Admin Users
  getUsers: (params) => api.get('/admin/users/', { params }).then((res) => res.data),
  getUser: (userId) => api.get(`/admin/users/${userId}/`).then((res) => res.data),
  createUser: (data) => api.post('/admin/users/', data).then((res) => res.data),
  updateUser: (userId, data) => api.put(`/admin/users/${userId}/`, data).then((res) => res.data),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}/`).then((res) => res.data),
  
  // File Upload Methods
  createProductWithFile: (formData, onUploadProgress) => api.post('/products/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  }).then((res) => res.data),
  updateProductWithFile: (slug, formData, onUploadProgress) => api.put(`/products/${slug}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  }).then((res) => res.data),
  createCategoryWithFile: (formData, onUploadProgress) => api.post('/categories/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  }).then((res) => res.data),
  updateCategoryWithFile: (slug, formData, onUploadProgress) => api.put(`/categories/${slug}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  }).then((res) => res.data),
};