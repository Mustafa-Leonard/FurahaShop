import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../hooks/useCart';
import { Star, Heart, Share2, Truck, Shield, RotateCcw, MessageCircle } from 'lucide-react';

export default function ProductDetail() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const [productData, reviewsData] = await Promise.all([
          API.getProductById(productId),
          API.getProductReviews(productId),
        ]);
        setProduct(productData);
        setReviews(reviewsData.results || reviewsData);
      } catch (err) {
        console.error('Failed to fetch product:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProduct();
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Product not found</p>
      </div>
    );
  }

  const handleAddToCart = async () => {
    try {
      await addToCart(product.product_id, quantity);
      // Show success notification
      navigate('/cart');
    } catch (err) {
      console.error('Failed to add to cart:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-blue-600">Products</Link>
            <span>/</span>
            <span className="text-gray-900">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Product Images */}
          <div>
            <div className="bg-white rounded-lg overflow-hidden mb-4">
              <img
                src={product.main_image || '/placeholder.jpg'}
                alt={product.name}
                className="w-full h-96 object-cover"
              />
            </div>
            {product.images && product.images.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                <div className="bg-white rounded-lg overflow-hidden cursor-pointer border-2 border-blue-500">
                  <img src={product.main_image} alt="" className="w-full h-20 object-cover" />
                </div>
                {product.images.map((img, idx) => (
                  <div key={idx} className="bg-white rounded-lg overflow-hidden cursor-pointer hover:border-blue-500 border-2 border-transparent">
                    <img src={img.image} alt="" className="w-full h-20 object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
                <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                  <Heart className="w-6 h-6 text-gray-600" />
                </button>
              </div>
              <p className="text-gray-600">SKU: {product.sku}</p>
            </div>

            {/* Rating and Reviews */}
            <div className="flex items-center mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(product.rating)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="ml-2 text-gray-700">{product.rating.toFixed(1)} out of 5</span>
              <span className="ml-2 text-gray-500">({product.total_sold} reviews)</span>
            </div>

            {/* Price */}
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl font-bold text-gray-900">
                  KES {(product.discount_price || product.price).toLocaleString()}
                </span>
                {product.discount_price && (
                  <>
                    <span className="text-2xl text-gray-500 line-through">
                      KES {product.price.toLocaleString()}
                    </span>
                    <span className="text-2xl text-red-600 font-semibold">
                      -% {product.get_discount_percentage}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-600">
                Free shipping on orders over KES 5000
              </p>
            </div>

            {/* Stock Status */}
            <div className={`mb-6 p-3 rounded-lg text-sm font-semibold ${
              product.quantity_in_stock > 0
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}>
              {product.quantity_in_stock > 0
                ? `${product.quantity_in_stock} in stock`
                : 'Out of stock'}
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
              <div className="flex items-center border border-gray-300 rounded-lg w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 text-center border-0 focus:outline-none"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={product.quantity_in_stock === 0}
                className="py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add to Cart
              </button>
              <button className="py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition">
                Buy Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t">
              <div className="text-center">
                <Truck className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                <p className="text-sm font-semibold text-gray-900">Free Shipping</p>
                <p className="text-xs text-gray-600">On orders over KES 5000</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                <p className="text-sm font-semibold text-gray-900">Secure Payment</p>
                <p className="text-xs text-gray-600">100% protected</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                <p className="text-sm font-semibold text-gray-900">Easy Returns</p>
                <p className="text-xs text-gray-600">30-day returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b">
            <div className="flex">
              {['details', 'reviews', 'shipping'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 font-semibold transition ${
                    activeTab === tab
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'details' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h3>
                <div className="prose prose-sm max-w-none">
                  <p className="text-gray-700 mb-4">{product.description}</p>
                  {product.dimensions && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-900">Dimensions</h4>
                      <p className="text-gray-600">{product.dimensions}</p>
                    </div>
                  )}
                  {product.weight && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-900">Weight</h4>
                      <p className="text-gray-600">{product.weight} kg</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Reviews</h3>
                <div className="space-y-4">
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <div key={review.id} className="pb-4 border-b last:border-b-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-gray-900">{review.title}</p>
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-gray-500">{review.created_at}</p>
                        </div>
                        <p className="text-gray-700 mb-2">{review.content}</p>
                        <p className="text-sm text-gray-600">By {review.customer}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping & Returns</h3>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h4 className="font-semibold text-gray-900">Shipping</h4>
                    <p>Free shipping on orders over KES 5000. Standard delivery takes 3-5 business days.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Returns</h4>
                    <p>30-day money-back guarantee. If you're not satisfied, we'll arrange a free return.</p>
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
