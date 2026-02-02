import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import API from '../utils/api';
import { 
  BarChart3, 
  Users, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  Lock, 
  Save, 
  X,
  Package,
  Settings,
  LogOut,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  Search,
  Calendar,
  TrendingDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Shield,
  UserCheck,
  CreditCard,
  Activity,
  PieChart,
  FileText,
  Bell,
  Mail,
  Clock,
  ChevronRight
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('today');
  const [notifications, setNotifications] = useState([]);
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

  // Check admin authentication
  useEffect(() => {
    const isAdminAuthenticated = localStorage.getItem('adminAuthenticated');
    const isAdminUser = user?.user_type === 'admin';
    
    if (!isAdminAuthenticated && !isAdminUser) {
      navigate('/admin-login');
      return;
    }
    
    fetchData();
    fetchNotifications();

    // WebSocket connection for real-time updates
    let ws = null;
    if (isAuthenticated && isAdminUser) {
      const token = localStorage.getItem('token');
      const wsUrl = `ws://localhost:8000/ws/dashboard/?token=${token}`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => console.log('Admin Dashboard WebSocket Connected');
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'dashboard_update') {
          const { type, payload } = data.message;
          
          // Add notification for update
          setNotifications(prev => [{
            id: Date.now(),
            type: 'info',
            message: `${type.replace('_', ' ')} update received`,
            time: new Date().toLocaleTimeString()
          }, ...prev.slice(0, 9)]);
          
          switch (type) {
            case 'new_order':
              setOrders(prev => [payload, ...prev]);
              fetchStats(); // Update stats only
              break;
            case 'order_updated':
              setOrders(prev => prev.map(order => 
                order.order_id === payload.order_id ? payload : order
              ));
              break;
            case 'new_user':
              setUsers(prev => [payload, ...prev]);
              fetchStats();
              break;
            default:
              fetchStats();
          }
        }
      };

      ws.onerror = console.error;
      ws.onclose = () => console.log('Admin Dashboard WebSocket Disconnected');
    }

    return () => {
      if (ws) ws.close();
    };
  }, [user, navigate, isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashboardData, usersData, ordersData] = await Promise.all([
        API.getAdminDashboard(),
        API.getUsers({ limit: 50 }),
        API.getAllOrders({ limit: 50 }),
      ]);
      setStats(dashboardData);
      setUsers(usersData.results || usersData);
      setOrders(ordersData.results || ordersData);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const dashboardData = await API.getAdminDashboard();
      setStats(dashboardData);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const fetchNotifications = async () => {
    // Mock notifications - in real app, fetch from API
    setNotifications([
      { id: 1, type: 'success', message: 'New order #ORD-0012 received', time: '10:30 AM' },
      { id: 2, type: 'warning', message: 'Low stock alert for Product #123', time: '9:15 AM' },
      { id: 3, type: 'info', message: 'Weekly report generated', time: 'Yesterday' },
    ]);
  };

  const handleCredentialChange = (e) => {
    const { name, value } = e.target;
    setNewCredentials(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveCredentials = async () => {
    setCredentialError('');
    setCredentialSuccess('');

    if (!newCredentials.username || !newCredentials.password) {
      setCredentialError('Username and password are required');
      return;
    }

    if (newCredentials.password !== newCredentials.confirmPassword) {
      setCredentialError('Passwords do not match');
      return;
    }

    if (newCredentials.password.length < 8) {
      setCredentialError('Password must be at least 8 characters');
      return;
    }

    try {
      // In a real app, make API call here
      localStorage.setItem('adminCredentials', JSON.stringify({
        username: newCredentials.username,
        password: newCredentials.password,
      }));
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

  const handleExportData = (type) => {
    // Export functionality
    console.log(`Exporting ${type} data`);
    // In real app: generate and download CSV/Excel
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      return user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
             user.first_name?.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [users, searchQuery]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Welcome back, {localStorage.getItem('adminUsername') || 'Admin'} 👋
              </p>
            </div>
            
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <div className="relative group">
                <button className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors relative">
                  <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 hidden group-hover:block z-50">
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map(notif => (
                      <div key={notif.id} className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-full ${
                            notif.type === 'success' ? 'bg-green-100 text-green-600' :
                            notif.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-blue-100 text-blue-600'
                          }`}>
                            {notif.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
                             notif.type === 'warning' ? <AlertCircle className="w-4 h-4" /> :
                             <Bell className="w-4 h-4" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900 dark:text-white">{notif.message}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={fetchData}
                className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/30 transition-colors"
                title="Refresh data"
              >
                <RefreshCw className="w-5 h-5" />
              </button>

              <div className="flex gap-2">
                <Link
                  to="/admin/products"
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all font-semibold flex items-center gap-2"
                >
                  <Package className="w-4 h-4" />
                  Products
                </Link>
                <Link
                  to="/admin/categories"
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition-all font-semibold flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Categories
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-2xl shadow-lg p-6 border border-blue-100 dark:border-blue-800/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">KES {(stats?.total_revenue || 0).toLocaleString()}</p>
                <div className="flex items-center gap-2 mt-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600">+12.5%</span>
                  <span className="text-sm text-gray-500">from last month</span>
                </div>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-xl">
                <DollarSign className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-green-50 dark:from-gray-800 dark:to-green-900/20 rounded-2xl shadow-lg p-6 border border-green-100 dark:border-green-800/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.total_orders || 0}</p>
                <div className="flex items-center gap-2 mt-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600">+8.2%</span>
                  <span className="text-sm text-gray-500">from last week</span>
                </div>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-xl">
                <ShoppingCart className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-purple-900/20 rounded-2xl shadow-lg p-6 border border-purple-100 dark:border-purple-800/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.total_users || 0}</p>
                <div className="flex items-center gap-2 mt-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600">+5.3%</span>
                  <span className="text-sm text-gray-500">new this month</span>
                </div>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-xl">
                <Users className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-orange-50 dark:from-gray-800 dark:to-orange-900/20 rounded-2xl shadow-lg p-6 border border-orange-100 dark:border-orange-800/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Conversion Rate</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.growth_rate || 0}%</p>
                <div className="flex items-center gap-2 mt-2">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-red-600">-2.1%</span>
                  <span className="text-sm text-gray-500">needs attention</span>
                </div>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-xl">
                <Activity className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Order Value</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">KES {((stats?.total_revenue || 0) / (stats?.total_orders || 1)).toLocaleString()}</p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending Orders</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {orders.filter(o => o.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {users.filter(u => u.is_active).length}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500" />
            </div>
          </div>
        </div>

        {/* Main Dashboard Content */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Tab Navigation */}
          <div className="flex flex-wrap border-b border-gray-200 dark:border-gray-700">
            {[
              { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-5 h-5" /> },
              { id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-5 h-5" /> },
              { id: 'users', label: 'Users', icon: <Users className="w-5 h-5" /> },
              { id: 'reports', label: 'Reports', icon: <PieChart className="w-5 h-5" /> },
              { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Quick Actions */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <button className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-800/30 transition-colors text-left">
                      <div className="flex items-center justify-between">
                        <div>
                          <Package className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2" />
                          <h3 className="font-semibold text-gray-900 dark:text-white">Add Product</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Create new product listing</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </button>
                    <button className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl hover:bg-green-100 dark:hover:bg-green-800/30 transition-colors text-left">
                      <div className="flex items-center justify-between">
                        <div>
                          <FileText className="w-8 h-8 text-green-600 dark:text-green-400 mb-2" />
                          <h3 className="font-semibold text-gray-900 dark:text-white">Generate Report</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Create sales analytics report</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </button>
                    <button className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-800/30 transition-colors text-left">
                      <div className="flex items-center justify-between">
                        <div>
                          <Mail className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-2" />
                          <h3 className="font-semibold text-gray-900 dark:text-white">Send Newsletter</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Email all customers</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </button>
                    <button className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl hover:bg-orange-100 dark:hover:bg-orange-800/30 transition-colors text-left">
                      <div className="flex items-center justify-between">
                        <div>
                          <Shield className="w-8 h-8 text-orange-600 dark:text-orange-400 mb-2" />
                          <h3 className="font-semibold text-gray-900 dark:text-white">Security Check</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Review security settings</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </button>
                  </div>
                </div>

                {/* Recent Orders Table */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Orders</h2>
                    <Link to="/admin/orders" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                      View All Orders
                    </Link>
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Order #</th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Customer</th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Amount</th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Status</th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Date</th>
                          <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                              {order.order_number}
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{order.customer_name}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{order.customer_email}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                              KES {order.total_amount?.toLocaleString()}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                              {new Date(order.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors">
                                  <Edit className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-6">
                {/* Orders Filter Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => handleExportData('orders')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                  </div>
                </div>

                {/* Orders Table */}
                <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Order #</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Customer</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Items</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Total</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Status</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Payment</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-900 dark:text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredOrders.slice(0, 10).map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="px-6 py-4 font-bold text-blue-600 dark:text-blue-400">
                            {order.order_number}
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">{order.customer_name}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{order.customer_email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-900 dark:text-white">
                            {order.items_count || 1}
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                            KES {order.total_amount?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                              {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              order.payment_status === 'paid' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => handleExportData('users')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export Users
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredUsers.slice(0, 9).map((user) => (
                    <div key={user.id} className="bg-white dark:bg-gray-700 rounded-xl shadow-md border border-gray-200 dark:border-gray-600 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            {user.first_name?.[0] || user.email?.[0]}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">
                              {user.first_name} {user.last_name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">User Type:</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">{user.user_type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Joined:</span>
                          <span className="text-sm text-gray-900 dark:text-white">
                            {new Date(user.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                        <button className="flex-1 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-800/30 transition-colors text-sm font-medium">
                          View Profile
                        </button>
                        <button className="px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Settings</h2>
                  
                  {/* Credentials Management */}
                  <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/10 rounded-2xl p-6 border border-red-200 dark:border-red-800/30">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-xl">
                          <Lock className="w-6 h-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Admin Credentials</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Change your admin login credentials</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsEditingCredentials(!isEditingCredentials)}
                        className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                          isEditingCredentials
                            ? 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                            : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg'
                        }`}
                      >
                        {isEditingCredentials ? 'Cancel' : 'Edit Credentials'}
                      </button>
                    </div>

                    {credentialError && (
                      <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-xl">
                        <p className="text-red-700 dark:text-red-400 text-sm">{credentialError}</p>
                      </div>
                    )}

                    {credentialSuccess && (
                      <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl">
                        <p className="text-green-700 dark:text-green-400 text-sm">{credentialSuccess}</p>
                      </div>
                    )}

                    {!isEditingCredentials ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-white dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Username</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">
                            {localStorage.getItem('adminUsername') || 'admin'}
                          </p>
                        </div>
                        <div className="p-4 bg-white dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Password Status</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-white">••••••••</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                            New Username
                          </label>
                          <input
                            type="text"
                            name="username"
                            value={newCredentials.username}
                            onChange={handleCredentialChange}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="Enter new username"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                              New Password
                            </label>
                            <input
                              type="password"
                              name="password"
                              value={newCredentials.password}
                              onChange={handleCredentialChange}
                              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                              placeholder="Enter new password"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                              Confirm Password
                            </label>
                            <input
                              type="password"
                              name="confirmPassword"
                              value={newCredentials.confirmPassword}
                              onChange={handleCredentialChange}
                              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                              placeholder="Confirm new password"
                            />
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <button
                            onClick={handleSaveCredentials}
                            className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 hover:shadow-lg transition-all"
                          >
                            <Save className="w-5 h-5" />
                            Save New Credentials
                          </button>
                          <button
                            onClick={() => {
                              setIsEditingCredentials(false);
                              setNewCredentials({ username: '', password: '', confirmPassword: '' });
                              setCredentialError('');
                            }}
                            className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-300 dark:hover:bg-gray-500 transition-all"
                          >
                            <X className="w-5 h-5" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Logout Section */}
                  <div className="mt-8">
                    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Session Management</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">Current Session</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Active since {new Date().toLocaleTimeString()}</p>
                          </div>
                          <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-400 rounded-full text-sm font-semibold">
                            Active
                          </span>
                        </div>
                        <button
                          onClick={handleLogout}
                          className="w-full px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 hover:shadow-lg transition-all flex items-center justify-center gap-3"
                        >
                          <LogOut className="w-5 h-5" />
                          Logout from Admin Panel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}