import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { Plus, Edit2, Trash2, ChevronLeft, Upload, X, ChevronDown, ChevronRight } from 'lucide-react';

export default function AdminCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [iconPreview, setIconPreview] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  
    const [formData, setFormData] = useState({
      name: '',
      description: '',
      slug: '',
      category_type: 'other',
      parent: null,
      search_aliases: '',
      icon: null,
      image: null,
    });
  
    const [allCategoriesFlat, setAllCategoriesFlat] = useState([]); // New state for all categories
  
    const CATEGORY_TYPES = [
      { value: 'men', label: 'For Men' },
      { value: 'women', label: 'For Women' },
      { value: 'kids', label: 'For Kids' },
      { value: 'boys', label: 'Boys' },
      { value: 'girls', label: 'Girls' },
      { value: 'other', label: 'Other' },
    ];
  
    useEffect(() => {
      fetchCategories();
      fetchAllCategoriesFlat(); // Fetch all categories for parent dropdown
    }, []);
  
    const fetchCategories = async () => {
      try {
        // Fetch only root categories for the main display
        const data = await API.getRootCategories();
        setCategories(Array.isArray(data) ? data : data?.results || []);
        setLoading(false);
      } catch (err) {
        setError('Failed to load categories');
        console.error(err);
        setLoading(false);
      }
    };
  
    const fetchAllCategoriesFlat = async () => {
      try {
        // Fetch all categories for the parent selection dropdown
        const data = await API.getAllCategories();
        setAllCategoriesFlat(Array.isArray(data) ? data : data?.results || []);
      } catch (err) {
        console.error('Failed to load all categories for dropdown:', err);
      }
    };
  
    // Helper to get all descendants of a category to prevent circular parent selection
    const getCategoryDescendants = (categoryId, allCats) => {
      const descendants = new Set();
      const children = allCats.filter(cat => cat.parent === categoryId);
      children.forEach(child => {
        descendants.add(child.id);
        getCategoryDescendants(child.id, allCats).forEach(id => descendants.add(id));
      });
      return descendants;
    };
    
    const handleInputChange = (e) => {
      const { name, value } = e.target;
      let newValue = value;
      
      if (name === 'name') {
        newValue = value;
        setFormData(prev => ({
          ...prev,
          [name]: newValue,
          slug: value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, ''),
        }));
        return;
      }
      
      // Handle parent selection (convert to integer or null)
      if (name === 'parent') {
        newValue = value === '' ? null : parseInt(value, 10);
      }
  
      setFormData(prev => ({
        ...prev,
        [name]: newValue,
      }));
    };
  const handleIconChange = (e) => {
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

      setFormData(prev => ({
        ...prev,
        icon: file,
      }));
      setError('');
    }
  };

  const handleImageChange = (e) => {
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
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      setFormData(prev => ({
        ...prev,
        image: file,
      }));
      setError('');
    }
  };

  const removeIcon = () => {
    setIconPreview('');
    setFormData(prev => ({
      ...prev,
      icon: null,
    }));
  };

  const removeImage = () => {
    setImagePreview('');
    setFormData(prev => ({
      ...prev,
      image: null,
    }));
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.slug) {
      setError('Name and slug are required');
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('description', formData.description);
      submitData.append('slug', formData.slug);
      submitData.append('category_type', formData.category_type);
      submitData.append('search_aliases', formData.search_aliases);
      if (formData.parent) submitData.append('parent', formData.parent);
      if (formData.icon instanceof File) submitData.append('icon', formData.icon);
      if (formData.image instanceof File) submitData.append('image', formData.image);

      if (editingId) {
        await API.updateCategoryWithFile(editingId, submitData);
        setSuccess('Category updated successfully!');
      } else {
        await API.createCategoryWithFile(submitData);
        setSuccess('Category created successfully!');
      }
      resetForm();
      fetchCategories();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save category');
    }
  };

  const handleEditCategory = (category) => {
    setFormData({
      name: category.name,
      description: category.description || '',
      slug: category.slug,
      category_type: category.category_type || 'other',
      parent: category.parent || null,
      search_aliases: category.search_aliases || '',
      icon: null,
      image: null,
    });
    setIconPreview(category.icon || '');
    setImagePreview(category.image || '');
    setEditingId(category.id || category.category_id);
    setIsAddingCategory(true);
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      await API.deleteCategory(id);
      setSuccess('Category deleted successfully!');
      fetchCategories();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete category');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      slug: '',
      category_type: 'other',
      parent: null,
      search_aliases: '',
      icon: null,
      image: null,
    });
    setIconPreview('');
    setImagePreview('');
    setEditingId(null);
    setIsAddingCategory(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition text-gray-900 dark:text-gray-100"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Manage Categories</h1>
          </div>
          <button
            onClick={() => setIsAddingCategory(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition"
          >
            <Plus className="w-5 h-5" />
            Add Category
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700">{success}</p>
          </div>
        )}

        {/* Add/Edit Category Form */}
        {isAddingCategory && (
          <div className="mb-8 bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              {editingId ? 'Edit Category' : 'Add New Category'}
            </h2>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    required
                  />
                </div>

                {/* Category Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category Type
                  </label>
                  <select
                    name="category_type"
                    value={formData.category_type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    {CATEGORY_TYPES.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Parent Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Parent Category (Optional)
                  </label>
                  <select
                    name="parent"
                    value={formData.parent || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">No Parent (Root Category)</option>
                    {allCategoriesFlat
                      .filter(cat => 
                        cat.id !== editingId && 
                        !getCategoryDescendants(editingId, allCategoriesFlat).has(cat.id)
                      )
                      .map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {'- '.repeat(cat.level || 0)}{cat.name}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none"
                ></textarea>
              </div>

              {/* Search Aliases */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Search Aliases (Comma-separated)
                </label>
                <input
                  type="text"
                  name="search_aliases"
                  value={formData.search_aliases}
                  onChange={handleInputChange}
                  placeholder="e.g., guys, gentlemen, ladies"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Alternative names for search (e.g., 'men' = guys, gentlemen)
                </p>
              </div>

              {/* Icon Upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category Icon (Boy/Girl/Type)
                  </label>
                  {iconPreview && (
                    <div className="relative mb-2 w-full max-w-xs">
                      <img 
                        src={iconPreview} 
                        alt="Icon Preview" 
                        className="w-16 h-16 object-cover rounded-lg border border-gray-300 dark:border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={removeIcon}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <label className="flex items-center justify-center w-full px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-primary-500 transition">
                    <div className="flex items-center gap-2">
                      <Upload size={18} className="text-gray-600 dark:text-gray-400" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {formData.icon ? 'Change Icon' : 'Upload Icon'}
                      </span>
                    </div>
                    <input
                      type="file"
                      name="icon"
                      accept="image/*"
                      onChange={handleIconChange}
                      className="hidden"
                    />
                  </label>
                  {formData.icon && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{formData.icon.name}</p>
                  )}
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category Image
                  </label>
                  {imagePreview && (
                    <div className="relative mb-2 w-full max-w-xs">
                      <img 
                        src={imagePreview} 
                        alt="Image Preview" 
                        className="w-full h-24 object-cover rounded-lg border border-gray-300 dark:border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <label className="flex items-center justify-center w-full px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-primary-500 transition">
                    <div className="flex items-center gap-2">
                      <Upload size={18} className="text-gray-600 dark:text-gray-400" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {formData.image ? 'Change Image' : 'Upload Image'}
                      </span>
                    </div>
                    <input
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  {formData.image && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{formData.image.name}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition font-semibold"
                >
                  {editingId ? 'Update Category' : 'Create Category'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Categories Hierarchy */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md dark:shadow-lg">
          <div className="p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Categories</h2>
            {categories.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">No categories found. Create one to get started!</p>
            ) : (
              <div className="space-y-2">
                {categories.map(category => (
                  <CategoryNode
                    key={category.id || category.category_id}
                    category={category}
                    isExpanded={expandedCategories.has(category.id || category.category_id)}
                    onToggleExpand={() => toggleExpanded(category.id || category.category_id)}
                    onEdit={() => handleEditCategory(category)}
                    onDelete={() => handleDeleteCategory(category.id || category.category_id)}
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

function CategoryNode({ category, isExpanded, onToggleExpand, onEdit, onDelete }) {
  const hasChildren = category.children && category.children.length > 0;

  return (
    <div>
      <div className="flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg group">
        {hasChildren ? (
          <button
            onClick={onToggleExpand}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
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

        {category.icon && (
          <img 
            src={category.icon} 
            alt={category.name}
            className="w-6 h-6 object-cover rounded"
          />
        )}

        <div className="flex-1">
          <div>
            <p className="font-semibold text-gray-900 dark:text-gray-100">{category.name}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {category.category_type} • {category.slug}
            </p>
            {category.search_aliases && (
              <p className="text-xs text-primary-500">Aliases: {category.search_aliases}</p>
            )}
          </div>
        </div>

        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
          <button
            onClick={onEdit}
            className="p-2 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900 rounded transition"
            title="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-red-600 hover:bg-red-50 rounded transition"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="ml-6 border-l border-gray-200 dark:border-gray-700">
          {category.children.map(child => (
            <CategoryNode
              key={child.id || child.category_id}
              category={child}
              isExpanded={expandedCategories.has(child.id || child.category_id)}
              onToggleExpand={() => onToggleExpand(child.id || child.category_id)}
              onEdit={() => onEdit(child)}
              onDelete={() => onDelete(child.id || child.category_id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
