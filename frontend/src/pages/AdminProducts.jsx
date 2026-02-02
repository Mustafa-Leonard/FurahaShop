import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../utils/api';
import { 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  Search,
  Filter,
  RefreshCw,
  Eye,
  Package,
  DollarSign,
  Hash,
  Star,
  Image as ImageIcon,
  Grid,
  List,
  ArrowUpDown,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';

export default function AdminProducts() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProducts, setSelectedProducts] = useState(new Set());

  // Check if user is authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsData, categoriesData] = await Promise.all([
        API.getProducts({ limit: 100 }),
        API.getCategories(),
      ]);
      setProducts(Array.isArray(productsData) ? productsData : productsData?.results || []);
      setCategories(Array.isArray(categoriesData) ? categoriesData : categoriesData?.results || []);
      setError('');
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product) => {
    // Navigate to edit product page or open modal
    navigate(`/admin/products/edit/${product.slug}`);
  };

  const handleDeleteProduct = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;

    try {
      await API.deleteProduct(slug);
      setSuccess('Product deleted successfully!');
      await fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete product');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) {
      setError('Please select products to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedProducts.size} selected products?`)) {
      return;
    }

    try {
      const promises = Array.from(selectedProducts).map(slug => API.deleteProduct(slug));
      await Promise.all(promises);
      setSuccess(`Successfully deleted ${selectedProducts.size} products`);
      setSelectedProducts(new Set());
      await fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete some products');
    }
  };

  const toggleSelectProduct = (slug) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
  };

  const selectAllProducts = () => {
    const allSlugs = filteredProducts.map(p => p.slug);
    setSelectedProducts(new Set(allSlugs));
  };

  const clearSelection = () => {
    setSelectedProducts(new Set());
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Unknown';
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Out of Stock', color: 'bg-red-100 text-red-800' };
    if (stock <= 10) return { text: 'Low Stock', color: 'bg-yellow-100 text-yellow-800' };
    return { text: 'In Stock', color: 'bg-green-100 text-green-800' };
  };

  const getDiscountPercentage = (price, discountPrice) => {
    if (!discountPrice) return 0;
    return Math.round(((price - discountPrice) / price) * 100);
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter(product => {
        const matchesSearch = 
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.brand?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = categoryFilter === 'all' || product.category === parseInt(categoryFilter);
        const matchesStatus = statusFilter === 'all' || 
          (statusFilter === 'active' ? product.is_active !== false : product.is_active === false);
        
        let matchesStock = true;
        if (stockFilter === 'low') {
          matchesStock = (product.quantity_in_stock || 0) <= 10;
        } else if (stockFilter === 'out') {
          matchesStock = (product.quantity_in_stock || 0) === 0;
        }

        return matchesSearch && matchesCategory && matchesStatus && matchesStock;
      })
      .sort((a, b) => {
        let aValue = a[sortBy];
        let bValue = b[sortBy];

        if (sortBy === 'name') {
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
        } else if (sortBy === 'price') {
          aValue = a.discount_price || a.price;
          bValue = b.discount_price || b.price;
        }

        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [products, searchQuery, categoryFilter, statusFilter, stockFilter, sortBy, sortOrder]);

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Product Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  View and manage all products
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={fetchData}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-600 dark:text-gray-400"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/admin/categories')}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg transition-all font-semibold"
              >
                <Package className="w-5 h-5" />
                Add Products (in Categories)
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl flex items-start gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-400">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-600 dark:text-red-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl flex items-start gap-3 animate-fade-in">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <p className="text-green-700 dark:text-green-400">{success}</p>
            <button onClick={() => setSuccess('')} className="ml-auto text-green-600 dark:text-green-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Products Management */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Toolbar */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products by name, SKU, or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Stock</option>
                  <option value="low">Low Stock (≤10)</option>
                  <option value="out">Out of Stock</option>
                </select>

                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <ArrowUpDown className="w-4 h-4" />
                  <span className="font-medium">{sortOrder === 'asc' ? 'A-Z' : 'Z-A'}</span>
                </button>

                <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}
                  >
                    <Grid className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}
                  >
                    <List className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedProducts.size > 0 && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 font-bold">{selectedProducts.size}</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedProducts.size} product{selectedProducts.size > 1 ? 's' : ''} selected
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={clearSelection}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 font-medium"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Selected
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Products List/Grid */}
          <div className="p-6">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No products found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {searchQuery || categoryFilter !== 'all' ? 'Try changing your filters' : 'Add products in the Categories section'}
                </p>
                <button
                  onClick={() => navigate('/admin/categories')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Go to Categories to Add Products
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard
                    key={product.slug}
                    product={product}
                    categories={categories}
                    onEdit={() => handleEditProduct(product)}
                    onDelete={() => handleDeleteProduct(product.slug)}
                    isSelected={selectedProducts.has(product.slug)}
                    onToggleSelect={() => toggleSelectProduct(product.slug)}
                    getStockStatus={getStockStatus}
                    getDiscountPercentage={getDiscountPercentage}
                  />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="w-12 px-4 py-3"></th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Product</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Category</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Price</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Stock</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredProducts.map(product => (
                      <ProductRow
                        key={product.slug}
                        product={product}
                        categories={categories}
                        onEdit={() => handleEditProduct(product)}
                        onDelete={() => handleDeleteProduct(product.slug)}
                        isSelected={selectedProducts.has(product.slug)}
                        onToggleSelect={() => toggleSelectProduct(product.slug)}
                        getStockStatus={getStockStatus}
                        getDiscountPercentage={getDiscountPercentage}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, categories, onEdit, onDelete, isSelected, onToggleSelect, getStockStatus, getDiscountPercentage }) {
  const stockStatus = getStockStatus(product.quantity_in_stock);
  const discountPercentage = getDiscountPercentage(product.price, product.discount_price);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow group">
      <div className="relative">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="absolute top-3 left-3 w-5 h-5 text-blue-600 rounded focus:ring-blue-500 z-10"
        />
        
        <div className="h-48 overflow-hidden">
          {product.main_image ? (
            <img 
              src={product.main_image} 
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              <ImageIcon className="w-12 h-12 text-gray-400" />
            </div>
          )}
        </div>
        
        {product.discount_price && (
          <div className="absolute top-3 right-3 bg-red-600 text-white px-2 py-1 rounded-lg font-bold text-sm">
            -{discountPercentage}%
          </div>
        )}
        
        {product.is_featured && (
          <div className="absolute bottom-3 left-3 bg-yellow-500 text-white px-2 py-1 rounded-lg text-xs font-bold">
            FEATURED
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white truncate">{product.name}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{product.sku}</p>
            {product.brand && (
              <p className="text-xs text-blue-600 dark:text-blue-400">{product.brand}</p>
            )}
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${stockStatus.color}`}>
            {stockStatus.text}
          </span>
        </div>

        <div className="mb-3">
          <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
            {product.description || 'No description'}
          </p>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            {product.discount_price ? (
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  KES {product.discount_price.toLocaleString()}
                </span>
                <span className="text-sm text-gray-500 line-through">
                  KES {product.price.toLocaleString()}
                </span>
              </div>
            ) : (
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                KES {product.price.toLocaleString()}
              </span>
            )}
          </div>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {product.quantity_in_stock || 0} in stock
          </span>
        </div>

        <div className="flex items-center gap-2 border-t border-gray-100 dark:border-gray-700 pt-4">
          <button
            onClick={onEdit}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductRow({ product, categories, onEdit, onDelete, isSelected, onToggleSelect, getStockStatus, getDiscountPercentage }) {
  const stockStatus = getStockStatus(product.quantity_in_stock);
  const discountPercentage = getDiscountPercentage(product.price, product.discount_price);
  const categoryName = categories.find(c => c.id === product.category)?.name || 'Unknown';

  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-4 py-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
        />
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded overflow-hidden">
            {product.main_image ? (
              <img 
                src={product.main_image} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-100 dark:bg-gray-600 flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-gray-400" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-gray-900 dark:text-white">{product.name}</p>
              {product.is_featured && (
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">{product.sku}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="text-gray-900 dark:text-white">{categoryName}</span>
      </td>
      <td className="px-4 py-4">
        <div>
          {product.discount_price ? (
            <div>
              <span className="font-bold text-gray-900 dark:text-white">
                KES {product.discount_price.toLocaleString()}
              </span>
              <div className="text-xs text-gray-500 line-through">
                KES {product.price.toLocaleString()}
              </div>
              <div className="text-xs text-red-600 font-semibold">
                Save {discountPercentage}%
              </div>
            </div>
          ) : (
            <span className="font-bold text-gray-900 dark:text-white">
              KES {product.price.toLocaleString()}
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-4">
        <div>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${stockStatus.color}`}>
            {stockStatus.text}
          </span>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {product.quantity_in_stock || 0} units
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
          product.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {product.is_active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-4 py-4">
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}