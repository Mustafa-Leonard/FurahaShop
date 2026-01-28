# Categories Store Integration Guide

## Overview

This guide shows how to integrate the hierarchical category system into the customer-facing store frontend.

---

## Architecture

```
Store Frontend
├── Category Filter Sidebar
│   ├── Display main categories
│   ├── Show subcategories on click
│   └── Filter products by selected category
├── Product Grid
│   ├── Display filtered products
│   ├── Show product category
│   └── Update on category selection
├── Search Bar
│   ├── Smart search with aliases
│   ├── Category suggestions
│   └── Filter results by type
└── Category Pages
    ├── Browse by Men/Women/Kids
    ├── Show category details
    ├── List products in category
    └── Show category icon/image
```

---

## Components to Create/Update

### 1. CategorySidebar Component

```jsx
// frontend/src/components/CategorySidebar.jsx
import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { ChevronRight, ChevronDown } from 'lucide-react';

export default function CategorySidebar({ onCategorySelect, selectedCategory }) {
  const [categories, setCategories] = useState([]);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await API.getRootCategories();
      setCategories(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load categories:', err);
      setLoading(false);
    }
  };

  const toggleExpanded = (categoryId) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedIds(newExpanded);
  };

  if (loading) {
    return <div className="p-4">Loading categories...</div>;
  }

  return (
    <div className="w-64 bg-white rounded-lg shadow-md p-4">
      <h2 className="text-lg font-bold text-gray-900 mb-4">Categories</h2>
      
      <div className="space-y-1">
        {categories.map(category => (
          <CategoryItem
            key={category.id}
            category={category}
            isExpanded={expandedIds.has(category.id)}
            isSelected={selectedCategory?.id === category.id}
            onSelect={onCategorySelect}
            onToggleExpand={() => toggleExpanded(category.id)}
            level={0}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryItem({ category, isExpanded, isSelected, onSelect, onToggleExpand, level }) {
  const hasChildren = category.children && category.children.length > 0;
  const padding = level * 1.5;

  return (
    <div>
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition ${
          isSelected
            ? 'bg-blue-100 text-blue-700 font-semibold'
            : 'hover:bg-gray-100 text-gray-700'
        }`}
        style={{ paddingLeft: `${0.75 + padding}rem` }}
      >
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="p-0.5"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        )}
        {!hasChildren && <div className="w-5"></div>}

        {category.icon && (
          <img
            src={category.icon}
            alt={category.name}
            className="w-5 h-5 rounded"
          />
        )}

        <button
          onClick={() => onSelect(category)}
          className="flex-1 text-left text-sm"
        >
          {category.name}
          {category.children && (
            <span className="text-xs text-gray-500 ml-1">
              ({category.children.length})
            </span>
          )}
        </button>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {category.children.map(child => (
            <CategoryItem
              key={child.id}
              category={child}
              isExpanded={expandedIds.has(child.id)}
              isSelected={isSelected}
              onSelect={onSelect}
              onToggleExpand={() => onToggleExpand(child.id)}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

### 2. StoreCategories Page

```jsx
// frontend/src/pages/StoreCategories.jsx
import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';
import CategorySidebar from '../components/CategorySidebar';
import { Grid, List } from 'lucide-react';

export default function StoreCategories() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid or list

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts();
    }
  }, [selectedCategory]);

  const fetchProducts = async () => {
    if (!selectedCategory) return;

    setLoading(true);
    try {
      const data = await API.getCategoryProducts(selectedCategory.id);
      setProducts(Array.isArray(data) ? data : data?.results || []);
    } catch (err) {
      console.error('Failed to load products:', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shop by Category</h1>

        <div className="flex gap-8">
          {/* Sidebar */}
          <CategorySidebar
            onCategorySelect={setSelectedCategory}
            selectedCategory={selectedCategory}
          />

          {/* Products */}
          <div className="flex-1">
            {selectedCategory ? (
              <div>
                {/* Category Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-4 mb-4">
                    {selectedCategory.image && (
                      <img
                        src={selectedCategory.image}
                        alt={selectedCategory.name}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                    )}
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {selectedCategory.name}
                      </h2>
                      {selectedCategory.description && (
                        <p className="text-gray-600 mt-2">
                          {selectedCategory.description}
                        </p>
                      )}
                      <p className="text-sm text-gray-500 mt-2">
                        {products.length} products
                      </p>
                    </div>
                  </div>

                  {/* View Mode Toggle */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded transition ${
                        viewMode === 'grid'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded transition ${
                        viewMode === 'list'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Products Display */}
                {loading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600">Loading products...</p>
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600">
                      No products found in this category
                    </p>
                  </div>
                ) : (
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                        : 'space-y-4'
                    }
                  >
                    {products.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        viewMode={viewMode}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">
                  Select a category to view products
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

### 3. Smart Search Component

```jsx
// frontend/src/components/SmartSearch.jsx
import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { Search } from 'lucide-react';

export default function SmartSearch({ onCategorySelect }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const searchCategories = async () => {
      setLoading(true);
      try {
        const results = await API.searchCategoriesSmartly(query);
        setSuggestions(Array.isArray(results) ? results : []);
        setShowSuggestions(true);
      } catch (err) {
        console.error('Search failed:', err);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(searchCategories, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectCategory = (category) => {
    onCategorySelect(category);
    setQuery('');
    setShowSuggestions(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2">
        <Search className="w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search categories... (try 'guys', 'ladies')"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowSuggestions(true)}
          className="flex-1 outline-none text-gray-700 text-sm"
        />
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
          {loading ? (
            <div className="p-4 text-center text-gray-600 text-sm">
              Searching...
            </div>
          ) : suggestions.length === 0 ? (
            <div className="p-4 text-center text-gray-600 text-sm">
              No categories found
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              {suggestions.map(category => (
                <button
                  key={category.id}
                  onClick={() => handleSelectCategory(category)}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 transition border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    {category.icon && (
                      <img
                        src={category.icon}
                        alt={category.name}
                        className="w-6 h-6 rounded"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">
                        {category.name}
                      </p>
                      {category.search_aliases && (
                        <p className="text-xs text-gray-500">
                          Also known as: {category.search_aliases}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

---

## Route Configuration

Update your router to include the categories page:

```jsx
// frontend/src/main.jsx
import StoreCategories from './pages/StoreCategories';

const router = createBrowserRouter([
  // ... existing routes ...
  {
    path: '/categories',
    element: <StoreCategories />
  }
]);
```

---

## Navigation Updates

### Header Navigation

Add link to categories page:

```jsx
// frontend/src/components/Header.jsx
<nav className="flex items-center gap-8">
  {/* ... existing links ... */}
  <NavLink to="/categories">
    Categories
  </NavLink>
  <SmartSearch onCategorySelect={handleCategorySelect} />
</nav>
```

### Category Filter on Homepage

```jsx
// frontend/src/pages/Store.jsx or similar
import CategorySidebar from '../components/CategorySidebar';
import SmartSearch from '../components/SmartSearch';

export default function Store() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  // ... rest of component
}
```

---

## API Integration

The following API calls are used:

```javascript
// Get root categories for sidebar
const categories = await API.getRootCategories();

// Get category children
const children = await API.getCategoryChildren('for-men');

// Get products in category (includes subcategories)
const products = await API.getCategoryProducts(categoryId);

// Smart search with aliases
const results = await API.searchCategoriesSmartly('guys');

// Get filtered categories by type
const menCategories = await API.getCategories(); // then filter by category_type
```

---

## Styling Recommendations

### Colors by Category Type

```css
/* Men */
.category-men { --color: #3b82f6; } /* Blue */

/* Women */
.category-women { --color: #ec4899; } /* Pink */

/* Kids */
.category-kids { --color: #10b981; } /* Green */

/* Boys */
.category-boys { --color: #6366f1; } /* Indigo */

/* Girls */
.category-girls { --color: #f472b6; } /* Rose */
```

### Icon Styling

```css
.category-icon {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.375rem;
  object-fit: cover;
}
```

---

## Features Implementation

### Feature 1: Category Breadcrumb

```jsx
function CategoryBreadcrumb({ category }) {
  const [ancestors, setAncestors] = useState([]);

  useEffect(() => {
    // Recursively fetch ancestors
    const fetchAncestors = async (cat) => {
      if (!cat.parent) return [cat];
      const parentData = await API.getCategories(); // or use API for parent
      return [cat, ...await fetchAncestors(parentData)];
    };

    fetchAncestors(category).then(setAncestors);
  }, [category]);

  return (
    <nav className="flex items-center gap-2">
      {ancestors.map((cat, idx) => (
        <React.Fragment key={cat.id}>
          {idx > 0 && <span>/</span>}
          <Link to={`/categories/${cat.slug}`}>{cat.name}</Link>
        </React.Fragment>
      ))}
    </nav>
  );
}
```

### Feature 2: Category Type Filter

```jsx
function CategoryTypeFilter({ onTypeSelect, selectedType }) {
  const types = [
    { value: 'all', label: 'All' },
    { value: 'men', label: 'Men', color: '#3b82f6' },
    { value: 'women', label: 'Women', color: '#ec4899' },
    { value: 'kids', label: 'Kids', color: '#10b981' },
  ];

  return (
    <div className="flex gap-2">
      {types.map(type => (
        <button
          key={type.value}
          onClick={() => onTypeSelect(type.value)}
          className={`px-4 py-2 rounded-lg transition ${
            selectedType === type.value
              ? 'bg-gray-900 text-white'
              : 'bg-gray-200 text-gray-700'
          }`}
          style={selectedType === type.value && type.color ? { backgroundColor: type.color } : {}}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
}
```

### Feature 3: Trending Categories

```jsx
function TrendingCategories() {
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    // Get top categories by sales (requires backend tracking)
    const fetchTrending = async () => {
      const categories = await API.getRootCategories();
      setTrending(categories.slice(0, 6));
    };

    fetchTrending();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {trending.map(category => (
        <Link key={category.id} to={`/categories/${category.slug}`}>
          <div className="relative h-48 rounded-lg overflow-hidden group">
            {category.image && (
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-105 transition"
              />
            )}
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
              <h3 className="text-white font-bold text-lg">{category.name}</h3>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
```

---

## Testing Checklist

- [ ] Category sidebar loads all root categories
- [ ] Clicking category expands/collapses children
- [ ] Selecting category loads products
- [ ] Smart search finds categories by name
- [ ] Smart search finds categories by alias
- [ ] Search suggestions show category icons
- [ ] Category page displays selected category info
- [ ] Product count shown correctly
- [ ] View mode toggle (grid/list) works
- [ ] Breadcrumb navigation works
- [ ] Type filter works (if implemented)
- [ ] Trending categories display (if implemented)
- [ ] Mobile responsive layout

---

## Performance Tips

1. **Lazy Load Categories**: Load children only when parent is expanded
2. **Memoize Components**: Use React.memo() for category items
3. **Cache API Responses**: Store categories in context/state
4. **Debounce Search**: Use 300ms delay for search input
5. **Paginate Products**: Load products in pages (limit 12 per page)
6. **Optimize Images**: Use webp format, lazy loading

---

## Accessibility

1. **Keyboard Navigation**: Support arrow keys for category selection
2. **ARIA Labels**: Add aria-label to buttons
3. **Focus States**: Clear focus indicators on interactive elements
4. **Screen Reader**: Use semantic HTML, proper headings

---

## Conclusion

This integration provides:
- Full category hierarchy display
- Smart search with aliases
- Product filtering by category
- Responsive, user-friendly interface
- Performance optimization ready

For questions, refer to CATEGORIES_IMPLEMENTATION.md or CATEGORIES_SETUP.md.
