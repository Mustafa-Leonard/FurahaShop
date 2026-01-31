import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import { Plus, Minus, Trash2 } from 'lucide-react';

const Cart = () => {
  const cartContext = useContext(CartContext);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Handle case when context is not available
  if (!cartContext) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Cart Error</h1>
        <p className="mb-8">Unable to load cart. Please refresh the page.</p>
      </div>
    );
  }

  const { cart, loading, error, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = cartContext;

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Please Login</h1>
        <p className="mb-8">You need to be logged in to view your cart.</p>
        <Link to="/login" className="bg-blue-500 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600">
          Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading your cart...</div>;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="text-red-500 mb-4">Error: {error}</div>
        <button onClick={() => window.location.reload()} className="bg-blue-500 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600">
          Retry
        </button>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="bg-blue-500 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Your Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        <div className="w-full lg:w-2/3">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <div key={item.cart_item_id} className="flex items-center justify-between p-4 border rounded-md">
                <div className="flex items-center gap-4">
                  <img 
                    src={item.product_details?.main_image || item.product?.main_image || '/placeholder.png'} 
                    alt={item.product_details?.name || item.product?.name || 'Product'} 
                    className="w-20 h-20 object-cover rounded-md" 
                    onError={(e) => { e.target.src = '/placeholder.png'; }}
                  />
                  <div>
                    <h2 className="font-bold">{item.product_details?.name || item.product?.name || 'Product'}</h2>
                    <p className="text-gray-500">Price: KES {parseFloat(item.price_at_addition || 0).toFixed(2)}</p>
                    <p className="text-sm text-gray-400">Subtotal: KES {parseFloat((item.quantity * parseFloat(item.price_at_addition || 0)).toFixed(2))}</p>
                  </div>
                </div>
                  <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        if (item.quantity > 1) {
                          updateQuantity(item.cart_item_id, item.quantity - 1);
                        } else {
                          removeFromCart(item.cart_item_id);
                        }
                      }} 
                      className="p-1 border rounded-md hover:bg-gray-100"
                      disabled={loading}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-[2rem] text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.cart_item_id, item.quantity + 1)} 
                      className="p-1 border rounded-md hover:bg-gray-100"
                      disabled={loading}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.cart_item_id)} 
                    className="text-red-500 hover:text-red-700"
                    disabled={loading}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Summary */}
        <div className="w-full lg:w-1/3">
          <div className="p-6 border rounded-md bg-gray-50">
            <h2 className="text-2xl font-bold mb-4">Summary</h2>
            <div className="flex justify-between mb-2">
              <span>Total Items:</span>
              <span>{totalItems}</span>
            </div>
            <div className="flex justify-between font-bold text-xl mb-4">
              <span>Total Price:</span>
              <span>KES {parseFloat(totalPrice || cart?.total_price || 0).toFixed(2)}</span>
            </div>
            <Link 
              to="/checkout" 
              className="w-full bg-blue-500 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-600 text-center block disabled:opacity-50"
              onClick={(e) => {
                if (!cart || !cart.items || cart.items.length === 0) {
                  e.preventDefault();
                  alert('Your cart is empty');
                }
              }}
            >
              Proceed to Checkout
            </Link>
            <button 
              onClick={async () => {
                if (window.confirm('Are you sure you want to clear your cart?')) {
                  await clearCart();
                }
              }} 
              className="w-full mt-4 bg-red-500 text-white font-bold py-2 px-4 rounded-md hover:bg-red-600 disabled:opacity-50"
              disabled={loading}
            >
              Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;