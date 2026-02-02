import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../utils/api';
import { BarChart3, Package, ShoppingCart, TrendingUp, Plus, Edit2, Trash2 } from 'lucide-react';

export default function VendorDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showProductForm, setShowProductForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.user_type !== 'vendor') {
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [dashboardData, productsData, ordersData] = await Promise.all([
        API.getVendorDashboard(),
        API.getVendorProducts(),
        API.getVendorOrders(),
      ]);
      setStats(dashboardData);
      setProducts(productsData.results || productsData);
      setOrders(ordersData.results || ordersData);
    } catch (err) {
      console.error('Failed to fetch vendor data:', err);
    } finally {
      // Loading complete
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Vendor Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Total Sales</p>
                <p className="text-3xl font-bold text-gray-900">KES {(stats?.total_sales || 0).toLocaleString()}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.total_orders || 0}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Products</p>
                <p className="text-3xl font-bold text-gray-900">{products.length}</p>
              </div>
              <Package className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Avg Rating</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.avg_rating || 0}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-8 overflow-hidden">
          <div className="flex border-b">
            {['overview', 'products', 'orders'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 font-semibold transition ${
                  activeTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Orders</h2>
                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50">
                        <div>
                          <p className="font-semibold text-gray-900">Order #{order.order_number}</p>
                          <p className="text-sm text-gray-600">{order.created_at}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">KES {order.total_amount.toLocaleString()}</p>
                          <p className={`text-sm ${
                            order.status === 'delivered' ? 'text-green-600' : 'text-yellow-600'
                          }`}>
                            {order.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">No orders yet.</p>
                )}
              </div>
            )}

            {activeTab === 'products' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Your Products</h2>
                  <button
                    onClick={() => setShowProductForm(!showProductForm)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Add Product
                  </button>
                </div>

                {showProductForm && (
                  <form className="bg-gray-50 p-6 rounded-lg mb-6 border">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">New Product</h3>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Product Name"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <textarea
                        placeholder="Product Description"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="4"
                      ></textarea>
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="number"
                          placeholder="Price"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="number"
                          placeholder="Stock Quantity"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                      >
                        Create Product
                      </button>
                    </div>
                  </form>
                )}

                {products.length > 0 ? (
                  <div className="space-y-4">
                    {products.map((product) => (
                      <div key={product.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex gap-4 flex-1">
                          <img
                            src={product.main_image || '/placeholder.jpg'}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg bg-gray-100"
                          />
                          <div>
                            <p className="font-semibold text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-600">Stock: {product.quantity_in_stock}</p>
                          </div>
                        </div>
                        <div className="text-right mr-4">
                          <p className="font-semibold text-gray-900">KES {product.price.toLocaleString()}</p>
                          <p className="text-sm text-gray-600">{product.total_sold} sold</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">No products yet.</p>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Orders</h2>
                {orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">Order #</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">Customer</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">Total</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">Status</th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-2">{order.order_number}</td>
                            <td className="px-4 py-2">{order.customer_name}</td>
                            <td className="px-4 py-2 font-semibold">KES {order.total_amount.toLocaleString()}</td>
                            <td className="px-4 py-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-2">
                              <Link to={`/orders/${order.id}`} className="text-blue-600 hover:text-blue-800">
                                View
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600">No orders yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
