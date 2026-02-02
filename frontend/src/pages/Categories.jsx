import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronRight, 
  Package, 
  AlertCircle,
  Sparkles,
  TrendingUp,
  Shield,
  Star
} from 'lucide-react';
import API from '../utils/api';

/**
 * Categories
 * A refined, professional catalog with cute & elegant design
 */
export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await API.getCategories();
        const list =
          Array.isArray(response)
            ? response
            : response?.results || response?.data || [];

        if (mounted) setCategories(list);
      } catch (err) {
        console.error('Category fetch failed:', err);
        if (mounted) {
          setError('We were unable to load categories at this time.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchCategories();
    return () => (mounted = false);
  }, []);

  /* ---------------------------------- */
  /* Enhanced Skeleton Card             */
  /* ---------------------------------- */
  const SkeletonCard = () => (
    <div className="relative rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 overflow-hidden animate-pulse group">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-gray-100/50 to-transparent dark:via-gray-800/20" />
      <div className="h-56 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-700" />
        </div>
      </div>
      <div className="p-6 space-y-4 relative">
        <div className="h-6 w-3/4 bg-gray-300 dark:bg-gray-700 rounded-lg mx-auto" />
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded" />
        <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-800 rounded" />
        <div className="pt-4">
          <div className="h-10 w-full bg-gray-300 dark:bg-gray-700 rounded-lg" />
        </div>
      </div>
    </div>
  );

  /* ---------------------------------- */
  /* Page States                        */
  /* ---------------------------------- */
  if (loading) {
    return (
      <PageLayout>
        <Header />
        <div className="relative">
          <div className="absolute -top-8 right-0 opacity-20">
            <Sparkles className="w-32 h-32 text-purple-400" />
          </div>
          <Grid>
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </Grid>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout>
        <div className="relative max-w-xl mx-auto mt-24">
          <div className="absolute -top-6 -right-6">
            <AlertCircle className="w-12 h-12 text-red-300 dark:text-red-700" />
          </div>
          <div className="relative backdrop-blur-sm bg-white/90 dark:bg-gray-900/90 border border-red-100 dark:border-red-900/50 rounded-2xl p-10 text-center shadow-2xl shadow-red-100/30 dark:shadow-red-900/10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-100 to-red-50 dark:from-red-900/30 dark:to-red-900/10 rounded-2xl mb-6">
              <AlertCircle className="w-8 h-8 text-red-500 dark:text-red-400" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
              Oops! Something went wrong
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              {error}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 text-white font-medium hover:shadow-lg hover:shadow-red-500/25 transform hover:-translate-y-0.5 transition-all duration-200"
            >
              Try Again
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!categories.length) {
    return (
      <PageLayout>
        <div className="relative text-center py-28">
          <div className="absolute top-1/4 left-1/4 opacity-10">
            <Package className="w-48 h-48 text-purple-400" />
          </div>
          <div className="relative backdrop-blur-sm bg-white/80 dark:bg-gray-900/80 rounded-3xl p-12 max-w-2xl mx-auto border border-gray-200 dark:border-gray-800">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-2xl mb-8">
              <Package className="w-10 h-10 text-purple-500 dark:text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
              Coming Soon!
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-lg mb-8 leading-relaxed">
              Our catalog is being carefully curated with the finest products. 
              We're putting the final touches to bring you an exceptional shopping experience.
            </p>
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 border border-purple-100 dark:border-purple-900">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                Check back soon for updates
              </span>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  /* ---------------------------------- */
  /* Main Render                        */
  /* ---------------------------------- */
  return (
    <PageLayout>
      <Header />
      
      <div className="relative">
        {/* Decorative elements */}
        <div className="absolute -top-10 -left-10 opacity-10">
          <Sparkles className="w-40 h-40 text-blue-400" />
        </div>
        <div className="absolute -bottom-10 -right-10 opacity-10">
          <TrendingUp className="w-40 h-40 text-pink-400" />
        </div>
        
        <Grid>
          {categories.map((category, index) => (
            <CategoryCard 
              key={category.id || category.slug} 
              category={category}
              index={index}
              isHovered={hoveredCard === category.id}
              onMouseEnter={() => setHoveredCard(category.id)}
              onMouseLeave={() => setHoveredCard(null)}
            />
          ))}
        </Grid>
      </div>
    </PageLayout>
  );
}

/* ========================================================================== */
/* Enhanced Components                                                       */
/* ========================================================================== */

function PageLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 px-4 sm:px-6 py-12 sm:py-20">
      <div className="max-w-7xl mx-auto relative">
        {children}
      </div>
    </div>
  );
}

function Header() {
  return (
    <header className="mb-16 text-center relative">
      {/* Decorative badge */}
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-100 dark:border-blue-800 mb-8">
        <Shield className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
          Premium Selection
        </span>
      </div>
      
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-8 text-gray-900 dark:text-white tracking-tight">
        Discover Our{' '}
        <span className="relative">
          <span className="relative z-10 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
            Collections
          </span>
          <span className="absolute -bottom-2 left-0 right-0 h-2 bg-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-800/30 dark:to-purple-800/30 rounded-full" />
        </span>
      </h1>
      
      <div className="w-32 h-1.5 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full mx-auto mb-8" />
      
      <p className="max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
        Explore handpicked categories featuring the finest products, 
        curated with love and attention to detail for your perfect shopping experience.
      </p>
      
      <div className="flex items-center justify-center gap-6 mt-8">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Quality Guaranteed</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-gray-300" />
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Trending Products</span>
        </div>
      </div>
    </header>
  );
}

function Grid({ children }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {children}
    </div>
  );
}

function CategoryCard({ category, index, isHovered, onMouseEnter, onMouseLeave }) {
  const colors = [
    'from-blue-100 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20',
    'from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20',
    'from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20',
    'from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20',
  ];
  
  const accentColors = [
    'bg-gradient-to-r from-blue-500 to-cyan-500',
    'bg-gradient-to-r from-purple-500 to-pink-500',
    'bg-gradient-to-r from-green-500 to-emerald-500',
    'bg-gradient-to-r from-amber-500 to-orange-500',
  ];
  
  const colorIndex = index % colors.length;
  const iconBg = colors[colorIndex];
  const accentBg = accentColors[colorIndex];

  return (
    <Link
      to={`/categories/${category.slug}/products`}
      className="block h-full group"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <article className="relative h-full">
        {/* Glow effect on hover */}
        {isHovered && (
          <div className={`absolute inset-0 ${accentBg.replace('bg-gradient', 'bg-gradient')} blur-xl opacity-20 rounded-2xl`} />
        )}
        
        <div className="relative h-full rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm overflow-hidden transition-all duration-300 group-hover:border-transparent group-hover:shadow-2xl group-hover:scale-[1.02]">
          {/* Top accent bar */}
          <div className={`h-1.5 w-full ${accentBg}`} />
          
          {/* Content */}
          <div className="p-6">
            {/* Icon with gradient background */}
            <div className={`w-16 h-16 ${iconBg} rounded-2xl flex items-center justify-center mb-6 transform group-hover:scale-110 transition-transform duration-300`}>
              {category.icon ? (
                <span className="text-2xl">{category.icon}</span>
              ) : (
                <Package className="w-8 h-8 text-gray-600 dark:text-gray-400" />
              )}
            </div>
            
            {/* Category name */}
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white group-hover:text-gray-800 dark:group-hover:text-white transition-colors">
              {category.name}
              {category.isFeatured && (
                <span className="ml-2 px-2 py-1 text-xs font-semibold bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 text-yellow-700 dark:text-yellow-400 rounded-full">
                  Featured
                </span>
              )}
            </h3>
            
            {/* Description */}
            {category.description && (
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-6 line-clamp-2 leading-relaxed">
                {category.description}
              </p>
            )}
            
            {/* Stats (if available) */}
            <div className="flex items-center gap-4 mb-8">
              {category.productCount && (
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {category.productCount} products
                  </span>
                </div>
              )}
              {category.isNew && (
                <span className="px-2 py-1 text-xs font-medium bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-700 dark:text-green-400 rounded-full">
                  New Arrivals
                </span>
              )}
            </div>
            
            {/* CTA Button */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                Explore Collection
              </span>
              <div className={`w-10 h-10 ${iconBg} rounded-full flex items-center justify-center transform group-hover:translate-x-2 transition-transform duration-300`}>
                <ChevronRight className="w-5 h-5 text-gray-700 dark:text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}