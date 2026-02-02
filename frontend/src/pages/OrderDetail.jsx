import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/api';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth'; // Import useAuth

export default function OrderDetail() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth(); // Get user and isAuthenticated from useAuth

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const orderData = await API.getOrderById(orderId);
        setOrder(orderData);
      } catch (err) {
        console.error('Failed to fetch order:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    let ws = null;
    if (isAuthenticated && user && orderId) {
      const token = localStorage.getItem('token');
      const wsUrl = `ws://localhost:8000/ws/orders/${orderId}/?token=${token}`; // Specific order WebSocket URL
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log(`Order ${orderId} WebSocket Connected`);
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'order_update') {
          setOrder(data.message.order); // Update the order details
        }
      };

      ws.onerror = (err) => {
        console.error(`Order ${orderId} WebSocket Error:`, err);
      };

      ws.onclose = () => {
        console.log(`Order ${orderId} WebSocket Disconnected`);
      };
    }

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [orderId, isAuthenticated, user]); // Reconnect WebSocket if orderId, auth status or user changes

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Order not found</p>
      </div>
    );
  }

  const statusSteps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = statusSteps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/dashboard" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Order #{order.order_number}</h1>
        </div>

        {/* Status Timeline */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Order Status</h2>
          <div className="flex items-center justify-between">
            {statusSteps.map((step, idx) => (
              <div key={step} className="flex flex-col items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white mb-2 ${
                  idx <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                }`}>
                  {idx <= currentStep ? '✓' : idx + 1}
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {step.charAt(0).toUpperCase() + step.slice(1)}
                </p>
                {idx < statusSteps.length - 1 && (
                  <div className={`h-1 w-full mt-2 ${idx < currentStep ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Order Items */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-4 border-b last:border-b-0">
                    <img
                      src={item.product?.main_image || '/placeholder.jpg'}
                      alt={item.product?.name}
                      className="w-20 h-20 object-cover rounded-lg bg-gray-100"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{item.product?.name}</h3>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        KES {(item.quantity * item.price_at_purchase).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">KES {item.price_at_purchase.toLocaleString()} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Shipping Information</h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Shipping Address</h3>
                  <p className="text-gray-700">{order.shipping_address}</p>
                  <p className="text-gray-700">{order.shipping_city}, {order.shipping_postal_code}</p>
                  <p className="text-gray-700">{order.shipping_country}</p>
                  <p className="text-gray-700 mt-2">{order.shipping_phone}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Billing Address</h3>
                  <p className="text-gray-700">{order.billing_address}</p>
                  <p className="text-gray-700">{order.billing_city}, {order.billing_postal_code}</p>
                  <p className="text-gray-700">{order.billing_country}</p>
                </div>
              </div>
              {order.estimated_delivery && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm font-semibold text-blue-900">
                    📦 Estimated Delivery: {order.estimated_delivery}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 pb-4 border-b">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>KES {order.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>KES {order.shipping_cost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax</span>
                  <span>KES {order.tax_amount.toLocaleString()}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>Discount</span>
                    <span>-KES {order.discount_amount.toLocaleString()}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-blue-600">KES {order.total_amount.toLocaleString()}</span>
              </div>

              {/* Payment Status */}
              <div className="mt-6 pt-4 border-t">
                <h3 className="font-semibold text-gray-900 mb-2">Payment Status</h3>
                <p className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                  order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                  order.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-6 space-y-2">
                <button className="w-full py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition">
                  Download Invoice
                </button>
                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                  <button className="w-full py-2 border border-red-300 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition">
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
