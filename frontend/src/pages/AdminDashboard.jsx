import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import API from '../utils/api';
import { BarChart3, Users, ShoppingCart, DollarSign, TrendingUp, Lock, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  // Admin credential management state
  const [isEditingCredentials, setIsEditingCredentials] = useState(false);
  const [credentialError, setCredentialError] = useState('');
  const [credentialSuccess, setCredentialSuccess] = useState('');
  const [newCredentials, setNewCredentials] = useState({
    username: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    // Check if user is admin OR has admin authentication
    const isAdminAuthenticated = localStorage.getItem('adminAuthenticated');
    const isAdminUser = user?.user_type === 'admin';
    
    if (!isAdminAuthenticated && !isAdminUser) {
      navigate('/admin-login');
      return;
    }
    
    fetchData();

    let ws = null;
    if (isAuthenticated && isAdminUser) { // Connect WebSocket only if authenticated admin
      const token = localStorage.getItem('token');
      const wsUrl = `ws://localhost:8000/ws/dashboard/?token=${token}`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Admin Dashboard WebSocket Connected');
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'dashboard_update') {
          const { type, payload } = data.message;
          switch (type) {
            case 'new_order':
            case 'order_updated':
              // Update orders list, possibly re-fetch stats or update individual order
              setOrders((prevOrders) => {
                const existingOrderIndex = prevOrders.findIndex(
                  (order) => order.order_id === payload.order_id
                );
                if (existingOrderIndex > -1) {
                  const updatedOrders = [...prevOrders];
                  updatedOrders[existingOrderIndex] = payload;
                  return updatedOrders;
                } else {
                  return [payload, ...prevOrders];
                }
              });
              // Refetch stats to update total orders, revenue etc.
              fetchData();
              break;
            case 'new_user':
              setUsers((prevUsers) => [payload, ...prevUsers]);
              fetchData();
              break;
            case 'new_product':
            case 'product_updated':
            case 'product_deleted':
              fetchData(); // Simplest to refetch all stats if products change
              break;
            default:
              break;
          }
        }
      };

      ws.onerror = (err) => {
        console.error('Admin Dashboard WebSocket Error:', err);
      };

      ws.onclose = () => {
        console.log('Admin Dashboard WebSocket Disconnected');
      };
    }

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [user, navigate, isAuthenticated]); // Add isAuthenticated to dependency array

  const fetchData = async () => {
    try {
      const [dashboardData, usersData, ordersData] = await Promise.all([
        API.getAdminDashboard(),
        API.getUsers({ limit: 10 }),
        API.getAllOrders({ limit: 10 }),
      ]);
      setStats(dashboardData);
      setUsers(usersData.results || usersData);
      setOrders(ordersData.results || ordersData);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      // Loading complete
    }
  };

  const handleCredentialChange = (e) => {
    const { name, value } = e.target;
    setNewCredentials(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveCredentials = async () => {
    setCredentialError('');
    setCredentialSuccess('');

    // Validation
    if (!newCredentials.username || !newCredentials.password) {
      setCredentialError('Username and password are required');
      return;
    }

    if (newCredentials.password !== newCredentials.confirmPassword) {
      setCredentialError('Passwords do not match');
      return;
    }

    if (newCredentials.password.length < 6) {
      setCredentialError('Password must be at least 6 characters');
      return;
    }

    try {
      // Save new credentials to localStorage
      localStorage.setItem('adminCredentials', JSON.stringify({
        username: newCredentials.username,
        password: newCredentials.password,
      }));

      // Update localStorage with new username
      localStorage.setItem('adminUsername', newCredentials.username);

      setCredentialSuccess('Admin credentials updated successfully!');
      setIsEditingCredentials(false);
      setNewCredentials({ username: '', password: '', confirmPassword: '' });

      setTimeout(() => setCredentialSuccess(''), 3000);
    } catch {
      setCredentialError('Failed to update credentials');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuthenticated');
    localStorage.removeItem('adminUsername');
    navigate('/admin-login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Admin Dashboard</h1>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/admin/products')}
              className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition font-semibold"
            >
              Manage Products
            </button>
            <button
              onClick={() => navigate('/admin/categories')}
              className="px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition font-semibold"
            >
              Manage Categories
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">KES {(stats?.total_revenue || 0).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats?.total_orders || 0}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-primary-500" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Total Users</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats?.total_users || 0}</p>
              </div>
              <Users className="w-8 h-8 text-secondary-500" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Total Products</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats?.total_products || 0}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-orange-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Growth Rate</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats?.growth_rate || 0}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg overflow-hidden">
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            {['overview', 'users', 'orders', 'reports', 'settings'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 font-semibold transition ${
                  activeTab === tab
                    ? 'text-primary-500 border-b-2 border-primary-500'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Quick Stats</h2>
                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="p-4 bg-primary-50 dark:bg-primary-900 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">This Month Revenue</p>
                    <p className="text-2xl font-bold text-primary-500 dark:text-primary-400">KES {(stats?.monthly_revenue || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">New Users</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats?.new_users || 0}</p>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Recent Orders</h2>
                {orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-gray-900 dark:text-gray-100">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Order #</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Customer</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Total</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Status</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-4 py-2 font-semibold">{order.order_number}</td>
                            <td className="px-4 py-2">{order.customer_name}</td>
                            <td className="px-4 py-2 font-semibold">KES {order.total_amount.toLocaleString()}</td>
                            <td className="px-4 py-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                'bg-secondary-100 text-secondary-800'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{order.created_at}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600 dark:text-gray-400">No orders found.</p>
                )}
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">User Management</h2>
                {users.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-gray-900 dark:text-gray-100">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">User</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Email</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Type</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Status</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-4 py-2 font-semibold">{u.first_name} {u.last_name}</td>
                            <td className="px-4 py-2">{u.email}</td>
                            <td className="px-4 py-2">
                              <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-semibold">
                                {u.user_type}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                u.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {u.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{u.created_at}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600 dark:text-gray-400">No users found.</p>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">All Orders</h2>
                {orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-gray-900 dark:text-gray-100">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Order #</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Customer</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Total</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Status</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Payment</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-gray-100">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-4 py-2 font-semibold">{order.order_number}</td>
                            <td className="px-4 py-2">{order.customer_name}</td>
                            <td className="px-4 py-2 font-semibold">KES {order.total_amount.toLocaleString()}</td>
                            <td className="px-4 py-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-secondary-100 text-secondary-800'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                order.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {order.payment_status}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{order.created_at}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600 dark:text-gray-400">No orders found.</p>
                )}
              </div>
            )}

            {activeTab === 'reports' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Reports & Analytics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Sales by Category</h3>
                    <p className="text-gray-600 dark:text-gray-400">Category breakdown coming soon...</p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Top Products</h3>
                    <p className="text-gray-600 dark:text-gray-400">Best sellers coming soon...</p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Customer Metrics</h3>
                    <p className="text-gray-600 dark:text-gray-400">Analytics coming soon...</p>
                  </div>
                  <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Revenue Trends</h3>
                    <p className="text-gray-600 dark:text-gray-400">Charts coming soon...</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Admin Settings</h2>

                {/* Credentials Management */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 border border-gray-200 dark:border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Lock className="w-6 h-6 text-red-600" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Admin Credentials</h3>
                    </div>
                    <button
                      onClick={() => setIsEditingCredentials(!isEditingCredentials)}
                      className={`px-4 py-2 rounded-lg font-semibold transition ${
                        isEditingCredentials
                          ? 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                          : 'bg-red-600 text-white hover:bg-red-700'
                      }`}
                    >
                      {isEditingCredentials ? 'Cancel' : 'Edit Credentials'}
                    </button>
                  </div>

                  {credentialError && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
                      <p className="text-red-700 text-sm">{credentialError}</p>
                    </div>
                  )}

                  {credentialSuccess && (
                    <div className="mb-4 p-3 bg-green-100 border border-green-300 rounded-lg">
                      <p className="text-green-700 text-sm">{credentialSuccess}</p>
                    </div>
                  )}

                  {!isEditingCredentials ? (
                    <div className="space-y-3">
                      <div className="p-3 bg-white dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-600">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Current Username</p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {localStorage.getItem('adminUsername') || 'Mustafa'}
                        </p>
                      </div>
                      <div className="p-3 bg-white dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-600">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Password Status</p>
                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">••••••••</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          New Username
                        </label>
                        <input
                          type="text"
                          name="username"
                          value={newCredentials.username}
                          onChange={handleCredentialChange}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                          placeholder="Enter new username"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          New Password
                        </label>
                        <input
                          type="password"
                          name="password"
                          value={newCredentials.password}
                          onChange={handleCredentialChange}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                          placeholder="Enter new password"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Confirm Password
                        </label>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={newCredentials.confirmPassword}
                          onChange={handleCredentialChange}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                          placeholder="Confirm new password"
                        />
                      </div>

                      <div className="flex gap-3 pt-4">
                        <button
                          onClick={handleSaveCredentials}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
                        >
                          <Save className="w-4 h-4" />
                          Save New Credentials
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingCredentials(false);
                            setNewCredentials({ username: '', password: '', confirmPassword: '' });
                            setCredentialError('');
                          }}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-400 dark:hover:bg-gray-500 transition"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Logout Button */}
                <div className="mt-6">
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
                  >
                    Logout from Admin Panel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
