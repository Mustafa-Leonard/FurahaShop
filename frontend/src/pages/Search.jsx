import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../utils/api';
import { Search, X, Tag } from 'lucide-react'; // Added Tag icon

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [productResults, setProductResults] = useState([]);
  const [categoryResults, setCategoryResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (searchParams.get('q')) {
      performSearch(searchParams.get('q'));
    }
  }, [searchParams]);

  const performSearch = async (query) => {
    if (!query.trim()) {
      setProductResults([]);
      setCategoryResults([]);
      setHasSearched(false);
      return;
    }

    try {
      setLoading(true);
      setHasSearched(true);

      const [productsData, categoriesData] = await Promise.all([
        API.searchProducts(query),
        API.searchCategoriesSmartly(query)
      ]);

      setProductResults(Array.isArray(productsData) ? productsData : productsData.results || []);
      setCategoryResults(Array.isArray(categoriesData) ? categoriesData : categoriesData.results || []);

    } catch (err) {
      console.error('Search failed:', err);
      setProductResults([]);
      setCategoryResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setSearchParams({ q: searchTerm });
      performSearch(searchTerm);
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    setProductResults([]);
    setCategoryResults([]);
    setHasSearched(false);
    setSearchParams({});
  };

  const totalResults = productResults.length + categoryResults.length;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Search Bar */}
        <div className="mb-12">
          <form onSubmit={handleSearch} className="relative">
            <div className="flex gap-2">
              <div className="grow relative">
                <Search className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products or categories..."
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="absolute right-4 top-3 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Searching...</p>
          </div>
        ) : hasSearched ? (
          <>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              {totalResults > 0
                ? `Found ${totalResults} result${totalResults !== 1 ? 's' : ''} for "${searchParams.get('q')}"`
                : `No results found for "${searchParams.get('q')}"`}
            </h2>

            {/* Category Results */}
            {categoryResults.length > 0 && (
              <div className="mb-10">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Tag className="w-5 h-5" /> Categories ({categoryResults.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categoryResults.map(category => (
                    <Link 
                      key={category.id} 
                      to={`/categories/${category.slug}`} // Assuming a category detail page
                      className="flex items-center gap-4 bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition"
                    >
                      {category.icon ? (
                        <img src={category.icon} alt={category.name} className="w-10 h-10 object-cover rounded" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-gray-600">
                          <Tag className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-gray-900">{category.name}</p>
                        {category.search_aliases && (
                          <p className="text-xs text-gray-500">Aliases: {category.search_aliases}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Product Results */}
            {productResults.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Search className="w-5 h-5" /> Products ({productResults.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {productResults.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.slug}`} // Changed from product.id to product.slug
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition group"
                    >
                      {/* Product Image */}
                      <div className="h-48 bg-gray-200 overflow-hidden flex items-center justify-center group-hover:scale-105 transition transform">
                        {product.main_image ? ( // Changed from product.image to product.main_image
                          <img src={product.main_image} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-3xl">📦</span>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">
                          {product.name}
                        </h3>

                        {/* Price */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-lg font-bold text-blue-600">
                            KES {product.price?.toLocaleString() || 'N/A'}
                          </span>
                          {product.discount_price && ( // Changed from original_price to discount_price
                            <span className="text-sm text-gray-500 line-through">
                              KES {product.price?.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {/* Rating */}
                        {product.rating && (
                          <div className="flex items-center gap-1 text-yellow-500">
                            {'★'.repeat(Math.round(product.rating))}
                            <span className="text-gray-600 text-sm ml-2">({product.rating})</span>
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Search Products & Categories</h2>
            <p className="text-gray-600">Enter a product name, keyword, or category to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
