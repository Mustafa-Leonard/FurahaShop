import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { Package, Calendar, DollarSign, ChevronRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth'; // Import useAuth

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, completed, cancelled
  const { user, isAuthenticated } = useAuth(); // Get user and isAuthenticated from useAuth

  useEffect(() => {
    console.log('isAuthenticated:', isAuthenticated);
    console.log('user:', user);

    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await API.getMyOrders(); // Changed from API.getOrders() to API.getMyOrders()
        console.log('API.getMyOrders() returned data:', data);
        const ordersList = Array.isArray(data) ? data : data?.results || [];
        console.log('Processed ordersList:', ordersList);
        setOrders(ordersList);
      } catch (err) {
        setError(err.message);
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) { // Only fetch orders if authenticated
      fetchOrders();
    } else {
      setLoading(false); // If not authenticated, stop loading and show no orders
      setOrders([]);
    }

    let ws = null;
    if (isAuthenticated && user) {
      const token = localStorage.getItem('token');
      const wsUrl = `ws://localhost:8000/ws/orders/?token=${token}`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Orders WebSocket Connected');
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'order_update') {
          // Update the specific order in the list or add new order
          setOrders((prevOrders) => {
            const existingOrderIndex = prevOrders.findIndex(
              (order) => order.order_id === data.message.order.order_id
            );

            if (existingOrderIndex > -1) {
              const updatedOrders = [...prevOrders];
              updatedOrders[existingOrderIndex] = data.message.order;
              return updatedOrders;
            } else {
              return [data.message.order, ...prevOrders]; // Add new order to the top
            }
          });
        }
      };

      ws.onerror = (err) => {
        console.error('Orders WebSocket Error:', err);
      };

      ws.onclose = () => {
        console.log('Orders WebSocket Disconnected');
      };
    }

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [isAuthenticated, user]); // Reconnect WebSocket if auth status or user changes

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    return order.status?.toLowerCase() === filter.toLowerCase();
  });
  console.log('Filtered orders for rendering:', filteredOrders);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
          <p className="text-gray-600">Track and manage your orders</p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mb-8 flex gap-2 flex-wrap">
          {['all', 'pending', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No orders found</p>
            <Link to="/products" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map(order => (
              <Link
                key={order.order_id} // Use order_id as key
                to={`/orders/${order.order_id}`} // Use order_id for navigation
                className="block bg-white rounded-lg shadow-md hover:shadow-lg transition p-6"
              >
                <div className="flex items-center justify-between">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-lg font-bold text-gray-900">
                        Order #{order.order_number}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                        {order.status || 'Unknown'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(order.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4" />
                        <span>{order.items?.length || 0} items</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-semibold text-gray-900">
                          KES {order.total_amount?.toLocaleString() || '0'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Navigation Arrow */}
                  <ChevronRight className="w-5 h-5 text-gray-400 ml-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
