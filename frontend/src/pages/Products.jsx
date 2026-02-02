import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'react-toastify';
import { 
  Star, 
  Heart, 
  ShoppingCart, 
  Filter, 
  ChevronDown, 
  X,
  Search,
  Grid,
  List,
  SlidersHorizontal,
  TrendingUp,
  Sparkles,
  Check,
  Clock,
  Truck,
  Shield,
  Eye,
  Loader2,
  CheckCircle
} from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingsFilter, setRatingsFilter] = useState([]);
  const [availabilityFilter, setAvailabilityFilter] = useState(['in_stock']);
  const [viewMode, setViewMode] = useState('grid');
  const [wishlist, setWishlist] = useState(new Set());
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [addingToCart, setAddingToCart] = useState(null);
  
  // Cart and Auth hooks
  const { addToCart, isProcessing, isInCart, getProductQuantity } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsData, categoriesData] = await Promise.all([
          API.getProducts({
            category: selectedCategory,
            ordering: getSortOrder(sortBy),
            search: searchQuery,
          }),
          API.getCategories(),
        ]);
        setProducts(productsData.results || productsData);
        setCategories(categoriesData.results || categoriesData);
      } catch (err) {
        console.error('Failed to fetch products:', err);
        toast.error('Failed to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCategory, sortBy, searchQuery]);

  const getSortOrder = (sortBy) => {
    switch (sortBy) {
      case 'newest': return '-created_at';
      case 'price_low': return 'price';
      case 'price_high': return '-price';
      case 'rating': return '-rating';
      case 'popular': return '-total_sold';
      default: return '-created_at';
    }
  };

  const handleAddToCart = async (productId, productName, productPrice) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    setAddingToCart(productId);
    try {
      await addToCart(productId, productName, 1);
      // Success toast is handled in CartContext
    } catch (error) {
      // Error toast is handled in CartContext
      console.error('Add to cart error:', error);
    } finally {
      setAddingToCart(null);
    }
  };

  const toggleWishlist = (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      return;
    }
    
    setWishlist(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
        toast.success('Removed from wishlist');
      } else {
        newSet.add(productId);
        toast.success('Added to wishlist');
      }
      return newSet;
    });
  };

  const toggleRatingFilter = (rating) => {
    setRatingsFilter(prev => {
      if (prev.includes(rating)) {
        return prev.filter(r => r !== rating);
      } else {
        return [...prev, rating];
      }
    });
  };

  const toggleAvailabilityFilter = (status) => {
    setAvailabilityFilter(prev => {
      if (prev.includes(status)) {
        return prev.filter(s => s !== status);
      } else {
        return [...prev, status];
      }
    });
  };

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Price filter
      const price = product.discount_price || product.price || 0;
      if (price < priceRange[0] || price > priceRange[1]) return false;

      // Rating filter
      if (ratingsFilter.length > 0) {
        const productRating = Math.floor(product.rating || 0);
        if (!ratingsFilter.includes(productRating)) return false;
      }

      // Availability filter
      const isInStock = (product.quantity_in_stock || 0) > 0;
      if (availabilityFilter.includes('in_stock') && !isInStock) return false;
      if (availabilityFilter.includes('out_of_stock') && isInStock) return false;

      return true;
    });
  }, [products, priceRange, ratingsFilter, availabilityFilter]);

  const getDiscountPercentage = (price, discountPrice) => {
    if (!discountPrice || price === 0) return 0;
    return Math.round(((price - discountPrice) / price) * 100);
  };

  const getStockStatus = (stock) => {
    if (stock === 0 || !stock) return { text: 'Out of Stock', color: 'text-red-600 bg-red-50', dotColor: 'bg-red-500' };
    if (stock <= 10) return { text: 'Low Stock', color: 'text-yellow-600 bg-yellow-50', dotColor: 'bg-yellow-500' };
    return { text: 'In Stock', color: 'text-green-600 bg-green-50', dotColor: 'bg-green-500' };
  };

  const toggleCategoryExpand = (categoryId) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
    setPriceRange([0, 50000]);
    setRatingsFilter([]);
    setAvailabilityFilter(['in_stock']);
    toast.info('All filters cleared');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Discover Amazing Products</h1>
              <p className="text-xl opacity-90 max-w-2xl">
                Browse through thousands of quality products at unbeatable prices with fast delivery.
              </p>
            </div>
            <div className="mt-6 md:mt-0">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-3 w-full md:w-80 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 hover:opacity-80 transition-opacity"
                  >
                    <X className="w-4 h-4 text-white/60" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile Filter Button */}
        <div className="md:hidden mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-xl shadow-md border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">Filters & Categories</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-gray-600 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-80 shrink-0`}>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 sticky top-24">
              {/* Categories */}
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5" />
                  Categories
                </h2>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
                      selectedCategory === '' 
                        ? 'bg-blue-50 text-blue-600 font-medium' 
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span>All Categories</span>
                    {selectedCategory === '' && (
                      <CheckCircle className="w-4 h-4 text-blue-600" />
                    )}
                  </button>
                  {categories.map((cat) => (
                    <div key={cat.id} className="space-y-1">
                      <button
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          if (cat.children && cat.children.length > 0) {
                            toggleCategoryExpand(cat.id);
                          }
                        }}
                        className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg transition-colors ${
                          selectedCategory === cat.id 
                            ? 'bg-blue-50 text-blue-600 font-medium' 
                            : 'hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <div className="flex items-center gap-1">
                          {cat.children && cat.children.length > 0 && (
                            <ChevronDown className={`w-4 h-4 transition-transform ${expandedCategory === cat.id ? 'rotate-180' : ''}`} />
                          )}
                          {selectedCategory === cat.id && (
                            <CheckCircle className="w-4 h-4 text-blue-600 ml-1" />
                          )}
                        </div>
                      </button>
                      {expandedCategory === cat.id && cat.children && (
                        <div className="ml-4 space-y-1">
                          {cat.children.map(subCat => (
                            <button
                              key={subCat.id}
                              onClick={() => setSelectedCategory(subCat.id)}
                              className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm flex items-center justify-between ${
                                selectedCategory === subCat.id 
                                  ? 'bg-blue-50 text-blue-600 font-medium' 
                                  : 'hover:bg-gray-50 text-gray-600'
                              }`}
                            >
                              <span>{subCat.name}</span>
                              {selectedCategory === subCat.id && (
                                <CheckCircle className="w-3 h-3 text-blue-600" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="p-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4">Price Range</h3>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>KES {priceRange[0].toLocaleString()}</span>
                    <span>KES {priceRange[1].toLocaleString()}</span>
                  </div>
                  <div className="relative h-2">
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gray-200 rounded-full"></div>
                    <div 
                      className="absolute top-0 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                      style={{
                        left: `${(priceRange[0] / 50000) * 100}%`,
                        right: `${100 - (priceRange[1] / 50000) * 100}%`
                      }}
                    ></div>
                    <input
                      type="range"
                      min="0"
                      max="50000"
                      step="500"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
                      className="absolute top-0 w-full h-2 opacity-0 cursor-pointer"
                    />
                    <input
                      type="range"
                      min="0"
                      max="50000"
                      step="500"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="absolute top-0 w-full h-2 opacity-0 cursor-pointer"
                    />
                  </div>
                  <div className="flex gap-3">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Min"
                      min="0"
                      max="50000"
                    />
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 50000])}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Max"
                      min="0"
                      max="50000"
                    />
                  </div>
                </div>
              </div>

              {/* Rating Filter */}
              <div className="p-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4">Customer Ratings</h3>
                <div className="space-y-2">
                  {[5, 4, 3].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => toggleRatingFilter(rating)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                        ratingsFilter.includes(rating) 
                          ? 'bg-yellow-50 border border-yellow-200' 
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < rating 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-700">& above</span>
                      </div>
                      {ratingsFilter.includes(rating) && (
                        <Check className="w-4 h-4 text-green-500" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Availability Filter */}
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-4">Availability</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => toggleAvailabilityFilter('in_stock')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                      availabilityFilter.includes('in_stock') 
                        ? 'bg-green-50 border border-green-200' 
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700">In Stock</span>
                    </div>
                    {availabilityFilter.includes('in_stock') && (
                      <Check className="w-4 h-4 text-green-500" />
                    )}
                  </button>
                  <button
                    onClick={() => toggleAvailabilityFilter('out_of_stock')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                      availabilityFilter.includes('out_of_stock') 
                        ? 'bg-red-50 border border-red-200' 
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-gray-700">Out of Stock</span>
                    </div>
                    {availabilityFilter.includes('out_of_stock') && (
                      <Check className="w-4 h-4 text-green-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Clear Filters */}
              {(selectedCategory || searchQuery || priceRange[0] > 0 || priceRange[1] < 50000 || ratingsFilter.length > 0 || availabilityFilter.length !== 1) && (
                <div className="p-6 border-t border-gray-100">
                  <button
                    onClick={clearAllFilters}
                    className="w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>

            {/* Features */}
            <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <h3 className="font-bold text-gray-900 mb-4">Why Shop With Us?</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Truck className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Free Shipping</p>
                    <p className="text-sm text-gray-600">On orders over KES 5000</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Secure Payment</p>
                    <p className="text-sm text-gray-600">100% secure transactions</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">24/7 Support</p>
                    <p className="text-sm text-gray-600">Dedicated customer service</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Header with Sort Options */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Showing {filteredProducts.length} of {products.length} products
                  </p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-gray-100 rounded-xl p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow' : 'hover:bg-gray-200'}`}
                    >
                      <Grid className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow' : 'hover:bg-gray-200'}`}
                    >
                      <List className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                  
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="newest">Newest Arrivals</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="popular">Most Popular</option>
                  </select>
                </div>
              </div>

              {/* Active Filters */}
              <div className="flex flex-wrap gap-2 mt-4">
                {selectedCategory && (
                  <span className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-sm font-medium flex items-center gap-1">
                    Category: {categories.find(c => c.id === selectedCategory)?.name}
                    <button 
                      onClick={() => setSelectedCategory('')}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {searchQuery && (
                  <span className="px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-sm font-medium flex items-center gap-1">
                    Search: {searchQuery}
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {(priceRange[0] > 0 || priceRange[1] < 50000) && (
                  <span className="px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-medium flex items-center gap-1">
                    Price: KES {priceRange[0].toLocaleString()} - KES {priceRange[1].toLocaleString()}
                    <button 
                      onClick={() => setPriceRange([0, 50000])}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {ratingsFilter.map(rating => (
                  <span key={rating} className="px-3 py-1.5 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium flex items-center gap-1">
                    {rating}⭐ & above
                    <button 
                      onClick={() => toggleRatingFilter(rating)}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {availabilityFilter.includes('out_of_stock') && (
                  <span className="px-3 py-1.5 bg-red-100 text-red-800 rounded-full text-sm font-medium flex items-center gap-1">
                    Showing Out of Stock
                    <button 
                      onClick={() => toggleAvailabilityFilter('out_of_stock')}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                    <div className="h-64 bg-gray-200"></div>
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                      <div className="h-8 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 mx-auto"
                >
                  <X className="w-4 h-4" />
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id || product.slug}
                    product={product}
                    isWishlisted={wishlist.has(product.id || product.slug)}
                    onToggleWishlist={() => toggleWishlist(product.id || product.slug)}
                    onAddToCart={handleAddToCart}
                    addingToCart={addingToCart}
                    isInCart={isInCart(product.id || product.product_id)}
                    getDiscountPercentage={getDiscountPercentage}
                    getStockStatus={getStockStatus}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProducts.map((product) => (
                  <ProductRow
                    key={product.id || product.slug}
                    product={product}
                    isWishlisted={wishlist.has(product.id || product.slug)}
                    onToggleWishlist={() => toggleWishlist(product.id || product.slug)}
                    onAddToCart={handleAddToCart}
                    addingToCart={addingToCart}
                    isInCart={isInCart(product.id || product.product_id)}
                    getDiscountPercentage={getDiscountPercentage}
                    getStockStatus={getStockStatus}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToCart, addingToCart, isInCart, getDiscountPercentage, getStockStatus }) {
  const discountPercentage = getDiscountPercentage(product.price, product.discount_price);
  const stockStatus = getStockStatus(product.quantity_in_stock);
  const isInStock = (product.quantity_in_stock || 0) > 0;
  const isProcessing = addingToCart === (product.id || product.product_id);
  const productId = product.id || product.product_id;
  const productName = product.name || 'Product';
  const productPrice = product.discount_price || product.price || 0;

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Product Image */}
      <div className="relative h-64 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent z-10"></div>
        <img
          src={product.main_image || product.image || '/api/placeholder/400/400'}
          alt={productName}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = '/api/placeholder/400/400';
          }}
        />
        
        {/* Badges */}
        <div className="absolute top-4 left-4 z-20">
          {product.is_featured && (
            <span className="px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Featured
            </span>
          )}
        </div>
        
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          {discountPercentage > 0 && (
            <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold rounded-full shadow-lg">
              -{discountPercentage}%
            </span>
          )}
          <button
            onClick={onToggleWishlist}
            className={`p-2 rounded-full shadow-lg transition-all ${
              isWishlisted 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-white text-gray-600 hover:bg-gray-50 hover:text-red-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Quick View Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 z-20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <div className="flex gap-2">
            <Link 
              to={`/products/${product.slug || productId}`}
              className="flex-1 px-4 py-2 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4" />
              View Details
            </Link>
            <button
              onClick={() => onAddToCart(productId, productName, productPrice)}
              disabled={!isInStock || isProcessing || isInCart}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              {isProcessing ? 'Adding...' : (isInCart ? 'In Cart' : 'Add')}
            </button>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-5">
        <div className="mb-2">
          <span className={`px-2 py-1 rounded text-xs font-medium ${stockStatus.color} flex items-center gap-1`}>
            <div className={`w-2 h-2 rounded-full ${stockStatus.dotColor}`}></div>
            {stockStatus.text}
          </span>
        </div>

        <Link to={`/products/${product.slug || productId}`}>
          <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors min-h-[3rem]">
            {productName}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.rating || 0) 
                    ? 'text-yellow-400 fill-current' 
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-600">
            {product.rating?.toFixed(1) || '0.0'} ({product.total_sold || 0} sold)
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-2xl font-bold text-gray-900">
              KES {productPrice.toLocaleString()}
            </span>
            {product.discount_price && product.price && (
              <span className="text-sm text-gray-500 line-through ml-2">
                KES {product.price.toLocaleString()}
              </span>
            )}
          </div>
          {product.total_sold > 100 && (
            <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              Popular
            </span>
          )}
        </div>

        {/* Add to Cart */}
        <button
          onClick={() => onAddToCart(productId, productName, productPrice)}
          disabled={!isInStock || isProcessing || isInCart}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Adding...
            </>
          ) : isInCart ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Added to Cart
            </>
          ) : !isInStock ? (
            <>
              <X className="w-5 h-5" />
              Out of Stock
            </>
          ) : (
            <>
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function ProductRow({ product, isWishlisted, onToggleWishlist, onAddToCart, addingToCart, isInCart, getDiscountPercentage, getStockStatus }) {
  const discountPercentage = getDiscountPercentage(product.price, product.discount_price);
  const stockStatus = getStockStatus(product.quantity_in_stock);
  const isInStock = (product.quantity_in_stock || 0) > 0;
  const isProcessing = addingToCart === (product.id || product.product_id);
  const productId = product.id || product.product_id;
  const productName = product.name || 'Product';
  const productPrice = product.discount_price || product.price || 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="flex">
        {/* Product Image */}
        <div className="w-32 md:w-48 relative shrink-0">
          <img
            src={product.main_image || product.image || '/api/placeholder/400/400'}
            alt={productName}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = '/api/placeholder/400/400';
            }}
          />
          {discountPercentage > 0 && (
            <span className="absolute top-3 left-3 px-2 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded shadow">
              -{discountPercentage}%
            </span>
          )}
        </div>

        {/* Product Info */}
        <div className="flex-1 p-5">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${stockStatus.color} flex items-center gap-1`}>
                  <div className={`w-2 h-2 rounded-full ${stockStatus.dotColor}`}></div>
                  {stockStatus.text}
                </span>
                {product.is_featured && (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                    Featured
                  </span>
                )}
              </div>

              <Link to={`/products/${product.slug || productId}`}>
                <h3 className="text-lg font-bold text-gray-900 hover:text-blue-600 transition-colors mb-2">
                  {productName}
                </h3>
              </Link>

              <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                {product.description || 'No description available'}
              </p>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < Math.floor(product.rating || 0) 
                            ? 'text-yellow-400 fill-current' 
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-600">
                    {product.rating?.toFixed(1) || '0.0'} ({product.total_sold || 0} sold)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <div className="mb-4 text-right">
                <span className="text-2xl font-bold text-gray-900">
                  KES {productPrice.toLocaleString()}
                </span>
                {product.discount_price && product.price && (
                  <div className="text-sm text-gray-500 line-through">
                    KES {product.price.toLocaleString()}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={onToggleWishlist}
                  className={`p-2 rounded-lg transition-colors ${
                    isWishlisted 
                      ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => onAddToCart(productId, productName, productPrice)}
                  disabled={!isInStock || isProcessing || isInCart}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShoppingCart className="w-4 h-4" />
                  )}
                  {isProcessing ? 'Adding...' : (isInCart ? 'In Cart' : (!isInStock ? 'Out of Stock' : 'Add to Cart'))}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}