import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  ChevronLeft, 
  Upload, 
  X, 
  ChevronDown, 
  ChevronRight,
  Folder,
  FolderOpen,
  Package,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Copy,
  Link,
  AlertCircle,
  CheckCircle,
  ArrowUpDown,
  MoreVertical,
  Layers,
  Grid,
  List,
  Hash,
  Tag,
  Shield
} from 'lucide-react';

export default function AdminCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryTypeFilter, setCategoryTypeFilter] = useState('all');
  const [productsInCategory, setProductsInCategory] = useState([]);
  
  // Category Form State
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    description: '',
    slug: '',
    category_type: 'other',
    parent: null,
    search_aliases: '',
    icon: null,
    image: null,
    is_active: true,
  });

  // Product Form State (for adding products within categories)
  const [productFormData, setProductFormData] = useState({
    name: '',
    description: '',
    price: '',
    discount_price: '',
    category: '',
    quantity_in_stock: '',
    sku: '',
    brand: '',
    weight: '',
    dimensions: '',
    is_featured: false,
    is_active: true,
    tags: '',
    image: null,
  });

  const [iconPreview, setIconPreview] = useState('');
  const [categoryImagePreview, setCategoryImagePreview] = useState('');
  const [productImagePreview, setProductImagePreview] = useState('');
  const [categoryUploadProgress, setCategoryUploadProgress] = useState(0);
  const [productUploadProgress, setProductUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const CATEGORY_TYPES = [
    { value: 'men', label: 'For Men', color: 'bg-blue-100 text-blue-800' },
    { value: 'women', label: 'For Women', color: 'bg-pink-100 text-pink-800' },
    { value: 'kids', label: 'For Kids', color: 'bg-green-100 text-green-800' },
    { value: 'boys', label: 'Boys', color: 'bg-cyan-100 text-cyan-800' },
    { value: 'girls', label: 'Girls', color: 'bg-purple-100 text-purple-800' },
    { value: 'other', label: 'Other', color: 'bg-gray-100 text-gray-800' },
  ];

  // Fetch all categories on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await API.getAllCategories();
      const processedData = Array.isArray(data) ? data : data?.results || [];
      setCategories(processedData);
      setError('');
    } catch (err) {
      setError('Failed to load categories');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch products for a specific category
  const fetchProductsInCategory = async (categoryId) => {
    try {
      const data = await API.getProducts({ category: categoryId });
      setProductsInCategory(Array.isArray(data) ? data : data?.results || []);
    } catch (err) {
      console.error('Failed to load products in category:', err);
    }
  };

  const handleCategoryInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    if (name === 'name') {
      setCategoryFormData(prev => ({
        ...prev,
        [name]: newValue,
        slug: newValue.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, ''),
      }));
      return;
    }
    
    if (name === 'parent') {
      const parentValue = value === '' ? null : parseInt(value, 10);
      setCategoryFormData(prev => ({
        ...prev,
        [name]: parentValue,
      }));
      return;
    }

    setCategoryFormData(prev => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const handleProductInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setProductFormData(prev => ({
      ...prev,
      [name]: newValue,
    }));

    // Auto-generate SKU from name
    if (name === 'name' && !productFormData.sku) {
      const sku = value.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 8) + 
                  Date.now().toString().substring(9);
      setProductFormData(prev => ({
        ...prev,
        sku: sku || prev.sku,
      }));
    }
  };

  const handleCategoryIconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError('Icon size must be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setIconPreview(reader.result);
      };
      reader.readAsDataURL(file);

      setCategoryFormData(prev => ({
        ...prev,
        icon: file,
      }));
      setError('');
    }
  };

  const handleCategoryImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setCategoryImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      setCategoryFormData(prev => ({
        ...prev,
        image: file,
      }));
      setError('');
    }
  };

  const handleProductImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file (JPG, PNG, GIF)');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setProductImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      setProductFormData(prev => ({
        ...prev,
        image: file,
      }));
      setError('');
    }
  };

  const removeCategoryIcon = () => {
    setIconPreview('');
    setCategoryFormData(prev => ({
      ...prev,
      icon: null,
    }));
  };

  const removeCategoryImage = () => {
    setCategoryImagePreview('');
    setCategoryFormData(prev => ({
      ...prev,
      image: null,
    }));
  };

  const removeProductImage = () => {
    setProductImagePreview('');
    setProductFormData(prev => ({
      ...prev,
      image: null,
    }));
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!categoryFormData.name || !categoryFormData.slug) {
      setError('Name and slug are required');
      return;
    }
    
    setIsUploading(true);
    setCategoryUploadProgress(0);

    try {
      const submitData = new FormData();
      submitData.append('name', categoryFormData.name);
      submitData.append('description', categoryFormData.description);
      submitData.append('slug', categoryFormData.slug);
      submitData.append('category_type', categoryFormData.category_type);
      submitData.append('search_aliases', categoryFormData.search_aliases);
      submitData.append('is_active', categoryFormData.is_active);
      if (categoryFormData.parent) submitData.append('parent', categoryFormData.parent);
      if (categoryFormData.icon instanceof File) submitData.append('icon', categoryFormData.icon);
      if (categoryFormData.image instanceof File) submitData.append('image', categoryFormData.image);

      const onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setCategoryUploadProgress(percentCompleted);
      };

      if (editingCategoryId) {
        await API.updateCategoryWithFile(editingCategoryId, submitData, onUploadProgress);
        setSuccess('Category updated successfully!');
      } else {
        await API.createCategoryWithFile(submitData, onUploadProgress);
        setSuccess('Category created successfully!');
      }
      
      resetCategoryForm();
      await fetchCategories();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save category');
    } finally {
      setIsUploading(false);
      setCategoryUploadProgress(0);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!productFormData.name || !productFormData.price || !productFormData.category) {
      setError('Name, price, and category are required');
      return;
    }

    if (parseFloat(productFormData.price) <= 0) {
      setError('Price must be greater than 0');
      return;
    }

    if (productFormData.discount_price && parseFloat(productFormData.discount_price) >= parseFloat(productFormData.price)) {
      setError('Discount price must be less than regular price');
      return;
    }

    setIsUploading(true);
    setProductUploadProgress(0);

    try {
      const submitData = new FormData();
      
      // Required fields
      submitData.append('name', productFormData.name);
      submitData.append('description', productFormData.description || '');
      submitData.append('price', parseFloat(productFormData.price));
      submitData.append('category', productFormData.category);
      submitData.append('quantity_in_stock', parseInt(productFormData.quantity_in_stock) || 0);
      
      // Optional fields
      if (productFormData.discount_price) {
        submitData.append('discount_price', parseFloat(productFormData.discount_price));
      }
      if (productFormData.sku) {
        submitData.append('sku', productFormData.sku);
      }
      if (productFormData.brand) {
        submitData.append('brand', productFormData.brand);
      }
      if (productFormData.weight) {
        submitData.append('weight', productFormData.weight);
      }
      if (productFormData.dimensions) {
        submitData.append('dimensions', productFormData.dimensions);
      }
      if (productFormData.tags) {
        submitData.append('tags', productFormData.tags);
      }
      
      submitData.append('is_featured', productFormData.is_featured);
      submitData.append('is_active', productFormData.is_active);
      submitData.append('status', 'available');

      // Auto-generate unique slug for new products
      const slug = `${productFormData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')}-${Date.now()}`;
      submitData.append('slug', slug);
      
      if (!productFormData.sku) {
        const autoSku = `SKU-${Date.now().toString().substring(9)}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        submitData.append('sku', autoSku);
      }

      if (productFormData.image instanceof File) {
        submitData.append('main_image', productFormData.image);
      }

      const onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setProductUploadProgress(percentCompleted);
      };

      await API.createProductWithFile(submitData, onUploadProgress);
      setSuccess('Product created successfully!');
      
      resetProductForm();
      // Refresh products in the selected category
      if (selectedCategoryId) {
        await fetchProductsInCategory(selectedCategoryId);
      }
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save product');
    } finally {
      setIsUploading(false);
      setProductUploadProgress(0);
    }
  };

  const handleEditCategory = (category) => {
    setCategoryFormData({
      name: category.name,
      description: category.description || '',
      slug: category.slug,
      category_type: category.category_type || 'other',
      parent: category.parent || null,
      search_aliases: category.search_aliases || '',
      icon: null,
      image: null,
      is_active: category.is_active !== false,
    });
    setIconPreview(category.icon || '');
    setCategoryImagePreview(category.image || '');
    setEditingCategoryId(category.id || category.category_id);
    setIsAddingCategory(true);
  };

  const handleEditProduct = (product) => {
    setProductFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      discount_price: product.discount_price || '',
      category: product.category,
      quantity_in_stock: product.quantity_in_stock || '',
      sku: product.sku || '',
      brand: product.brand || '',
      weight: product.weight || '',
      dimensions: product.dimensions || '',
      is_featured: product.is_featured || false,
      is_active: product.is_active !== false,
      tags: product.tags || '',
      image: null,
    });
    setProductImagePreview(product.main_image || '');
    setIsAddingProduct(true);
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? All subcategories and products will also be deleted.')) return;

    try {
      await API.deleteCategory(id);
      setSuccess('Category deleted successfully!');
      await fetchCategories();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete category. It may have subcategories or products.');
    }
  };

  const handleDeleteProduct = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await API.deleteProduct(slug);
      setSuccess('Product deleted successfully!');
      if (selectedCategoryId) {
        await fetchProductsInCategory(selectedCategoryId);
      }
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete product');
    }
  };

  const resetCategoryForm = () => {
    setCategoryFormData({
      name: '',
      description: '',
      slug: '',
      category_type: 'other',
      parent: null,
      search_aliases: '',
      icon: null,
      image: null,
      is_active: true,
    });
    setIconPreview('');
    setCategoryImagePreview('');
    setEditingCategoryId(null);
    setIsAddingCategory(false);
  };

  const resetProductForm = () => {
    setProductFormData({
      name: '',
      description: '',
      price: '',
      discount_price: '',
      category: selectedCategoryId || '',
      quantity_in_stock: '',
      sku: '',
      brand: '',
      weight: '',
      dimensions: '',
      is_featured: false,
      is_active: true,
      tags: '',
      image: null,
    });
    setProductImagePreview('');
    setIsAddingProduct(false);
  };

  const toggleExpanded = (categoryId) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const selectCategory = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setIsAddingProduct(true);
    setProductFormData(prev => ({
      ...prev,
      category: categoryId,
    }));
    fetchProductsInCategory(categoryId);
  };

  // Build category tree
  const categoryTree = useMemo(() => {
    const buildTree = (parentId = null) => {
      return categories
        .filter(cat => cat.parent === parentId)
        .map(cat => ({
          ...cat,
          children: buildTree(cat.id),
          level: parentId === null ? 0 : (categories.find(c => c.id === parentId)?.level || 0) + 1
        }));
    };
    return buildTree();
  }, [categories]);

  // Filter categories based on search
  const filteredCategories = useMemo(() => {
    const filterTree = (cats) => {
      return cats.filter(cat => {
        const matchesSearch = 
          cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cat.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (cat.search_aliases && cat.search_aliases.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesType = categoryTypeFilter === 'all' || cat.category_type === categoryTypeFilter;
        
        const hasMatchingChildren = filterTree(cat.children || []).length > 0;
        
        return (matchesSearch && matchesType) || hasMatchingChildren;
      }).map(cat => ({
        ...cat,
        children: filterTree(cat.children || [])
      }));
    };
    
    return filterTree(categoryTree);
  }, [categoryTree, searchQuery, categoryTypeFilter]);

  if (loading && categories.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading categories...</p>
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
                  Category & Product Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Organize categories and add products within them
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={fetchCategories}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-600 dark:text-gray-400"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsAddingCategory(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all font-semibold"
              >
                <Plus className="w-5 h-5" />
                Add Category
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

        {/* Main Content - Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Categories Tree & Add Category Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Add/Edit Category Form */}
            {isAddingCategory && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                        <Folder className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                          {editingCategoryId ? 'Edit Category' : 'Create New Category'}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {editingCategoryId ? 'Update category details' : 'Add a new category to your store'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={resetCategoryForm}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAddCategory} className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Category Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={categoryFormData.name}
                        onChange={handleCategoryInputChange}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="e.g., Electronics"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Parent Category
                      </label>
                      <select
                        name="parent"
                        value={categoryFormData.parent || ''}
                        onChange={handleCategoryInputChange}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        <option value="">No Parent (Root Category)</option>
                        {categories
                          .filter(cat => 
                            !editingCategoryId || 
                            (cat.id !== editingCategoryId)
                          )
                          .map(cat => (
                            <option key={cat.id} value={cat.id}>
                              {'— '.repeat(cat.level || 0)}{cat.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Category Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {CATEGORY_TYPES.map(type => (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setCategoryFormData(prev => ({ ...prev, category_type: type.value }))}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            categoryFormData.category_type === type.value
                              ? `${type.color} ring-2 ring-offset-2 ring-opacity-50`
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={categoryFormData.description}
                      onChange={handleCategoryInputChange}
                      rows="3"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                      placeholder="Brief description of the category..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Category Icon
                      </label>
                      <div className="space-y-4">
                        {iconPreview && (
                          <div className="relative">
                            <img 
                              src={iconPreview} 
                              alt="Icon Preview" 
                              className="w-20 h-20 object-cover rounded-xl border-2 border-gray-300 dark:border-gray-600"
                            />
                            <button
                              type="button"
                              onClick={removeCategoryIcon}
                              className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 transition-colors group">
                          <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                            {categoryFormData.icon ? 'Change Icon' : 'Upload Icon'}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">Recommended: 100×100px</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCategoryIconChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Category Image
                      </label>
                      <div className="space-y-4">
                        {categoryImagePreview && (
                          <div className="relative">
                            <img 
                              src={categoryImagePreview} 
                              alt="Image Preview" 
                              className="w-full h-32 object-cover rounded-xl border-2 border-gray-300 dark:border-gray-600"
                            />
                            <button
                              type="button"
                              onClick={removeCategoryImage}
                              className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 transition-colors group">
                          <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                            {categoryFormData.image ? 'Change Image' : 'Upload Image'}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">Recommended: 400×300px</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCategoryImageChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="is_active"
                        checked={categoryFormData.is_active}
                        onChange={handleCategoryInputChange}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div>
                        <span className="font-medium text-gray-900 dark:text-white">Active Category</span>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Inactive categories won't be shown</p>
                      </div>
                    </label>

                    <div className="flex gap-3">
                      {isUploading && categoryUploadProgress > 0 && (
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-500 transition-all duration-100 ease-out" 
                              style={{ width: `${categoryUploadProgress}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {categoryUploadProgress}%
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={resetCategoryForm}
                        className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-semibold"
                        disabled={isUploading}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold"
                        disabled={isUploading}
                      >
                        {editingCategoryId ? 'Update Category' : 'Create Category'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Categories Tree */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Categories Hierarchy</h2>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search categories..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                    <select
                      value={categoryTypeFilter}
                      onChange={(e) => setCategoryTypeFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    >
                      <option value="all">All Types</option>
                      {CATEGORY_TYPES.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {filteredCategories.length === 0 ? (
                  <div className="text-center py-8">
                    <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No categories found</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredCategories.map(category => (
                      <CategoryNode
                        key={category.id}
                        category={category}
                        depth={0}
                        isExpanded={expandedCategories.has(category.id)}
                        onToggleExpand={() => toggleExpanded(category.id)}
                        onEdit={() => handleEditCategory(category)}
                        onDelete={() => handleDeleteCategory(category.id)}
                        onSelect={() => selectCategory(category.id)}
                        isSelected={selectedCategoryId === category.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Add Product Form & Products in Selected Category */}
          <div className="space-y-8">
            {/* Add Product Form */}
            {selectedCategoryId && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-700 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                        <Package className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                          Add Product to Category
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Add new products to the selected category
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={resetProductForm}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAddProduct} className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={productFormData.name}
                      onChange={handleProductInputChange}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter product name"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Price (KES) *
                      </label>
                      <input
                        type="number"
                        name="price"
                        value={productFormData.price}
                        onChange={handleProductInputChange}
                        step="0.01"
                        min="0"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="0.00"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Stock
                      </label>
                      <input
                        type="number"
                        name="quantity_in_stock"
                        value={productFormData.quantity_in_stock}
                        onChange={handleProductInputChange}
                        min="0"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Product Image
                    </label>
                    <div className="space-y-4">
                      {productImagePreview && (
                        <div className="relative">
                          <img 
                            src={productImagePreview} 
                            alt="Preview" 
                            className="w-full h-32 object-cover rounded-xl border-2 border-gray-300 dark:border-gray-600"
                          />
                          <button
                            type="button"
                            onClick={removeProductImage}
                            className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                      <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 transition-colors group">
                        <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2" />
                        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                          {productFormData.image ? 'Change Image' : 'Upload Product Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                    {isUploading && productUploadProgress > 0 && (
                      <div className="flex items-center gap-2 mr-4">
                        <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500 transition-all duration-100 ease-out" 
                            style={{ width: `${productUploadProgress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {productUploadProgress}%
                        </span>
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-semibold"
                      disabled={isUploading}
                    >
                      Add Product
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Products in Selected Category */}
            {selectedCategoryId && productsInCategory.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Products in Category</h2>
                </div>

                <div className="p-6">
                  <div className="space-y-4">
                    {productsInCategory.map(product => (
                      <div key={product.slug} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <div className="flex items-center gap-3">
                          {product.main_image ? (
                            <img 
                              src={product.main_image} 
                              alt={product.name}
                              className="w-12 h-12 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-600 rounded-lg flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">{product.name}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              KES {product.price.toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.slug)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            {!selectedCategoryId && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="text-center">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Select a Category
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Click on any category in the tree to view and add products to it.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CategoryNode({ 
  category, 
  depth, 
  isExpanded, 
  onToggleExpand, 
  onEdit, 
  onDelete, 
  onSelect,
  isSelected 
}) {
  const hasChildren = category.children && category.children.length > 0;

  return (
    <>
      <div className={`flex items-center gap-2 p-3 rounded-lg transition-colors ${
        isSelected 
          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700' 
          : 'hover:bg-gray-50 dark:hover:bg-gray-700'
      }`}>
        {hasChildren ? (
          <button
            onClick={onToggleExpand}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            )}
          </button>
        ) : (
          <div className="w-6"></div>
        )}

        <button
          onClick={onSelect}
          className="flex-1 flex items-center gap-3 text-left"
        >
          {category.icon ? (
            <img 
              src={category.icon} 
              alt={category.name}
              className="w-8 h-8 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
            />
          ) : (
            <div className="w-8 h-8 bg-gray-100 dark:bg-gray-600 rounded-lg flex items-center justify-center">
              {hasChildren ? (
                <FolderOpen className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              ) : (
                <Folder className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              )}
            </div>
          )}
          
          <div style={{ marginLeft: `${depth * 24}px` }}>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900 dark:text-white">{category.name}</span>
              {!category.is_active && (
                <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                  Inactive
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-gray-500 dark:text-gray-400">{category.slug}</span>
              {category.search_aliases && (
                <span className="text-xs text-blue-600 dark:text-blue-400">
                  Aliases: {category.search_aliases}
                </span>
              )}
            </div>
          </div>
        </button>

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
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="space-y-1">
          {category.children.map(child => (
            <CategoryNode
              key={child.id}
              category={child}
              depth={depth + 1}
              isExpanded={isExpanded}
              onToggleExpand={onToggleExpand}
              onEdit={onEdit}
              onDelete={onDelete}
              onSelect={onSelect}
              isSelected={isSelected}
            />
          ))}
        </div>
      )}
    </>
  );
}