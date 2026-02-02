import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { 
  Star, 
  ShoppingCart, 
  Zap, 
  Award, 
  Gift, 
  Truck, 
  ShieldCheck, 
  Clock, 
  ArrowRight,
  ChevronRight,
  Mail,
  CheckCircle,
  Sparkles,
  Heart,
  Tag,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { useInView } from 'react-intersection-observer';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const heroRef = useRef(null);
  const scrollRef = useRef(null);

  // Intersection Observer for scroll animations
  const [heroRefInView, heroInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [featuresRef, featuresInView] = useInView({ triggerOnce: true, threshold: 0.2 });
  const [categoriesRef, categoriesInView] = useInView({ triggerOnce: true, threshold: 0.2 });
  const [productsRef, productsInView] = useInView({ triggerOnce: true, threshold: 0.2 });
  const [ctaRef, ctaInView] = useInView({ triggerOnce: true, threshold: 0.3 });
  const [newsletterRef, newsletterInView] = useInView({ triggerOnce: true, threshold: 0.3 });

  // Product card hover animation state
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);

  useEffect(() => {
    fetchData();
    
    // Scroll progress tracking
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = scrollTop / docHeight;
      setScrollProgress(scrollPercent);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsData, categoriesData] = await Promise.all([
        API.getProducts({ is_featured: true, limit: 8 }),
        API.getCategories(),
      ]);
      setFeaturedProducts(productsData.results || productsData);
      setCategories(categoriesData.results || categoriesData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setTimeout(() => setLoading(false), 1000); // Simulate loading for better UX
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      console.log('Subscribed with email:', email);
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <div className="overflow-hidden" ref={scrollRef}>
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 z-50 transform origin-left transition-transform duration-300"
           style={{ transform: `scaleX(${scrollProgress})` }}>
      </div>

      {/* Page Load Animation Overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="text-center space-y-8">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-spin-slow"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-16 h-16 text-white animate-pulse" />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Furaha Shop
              </h2>
              <p className="text-gray-600 animate-pulse">Loading your premium shopping experience...</p>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Hero Section */}
      <section 
        ref={heroRef}
        className="relative min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white overflow-hidden"
      >
        {/* Animated Background Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div 
              key={i}
              className="absolute w-1 h-1 bg-white/30 rounded-full animate-float-particles"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            />
          ))}
          
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 pt-32 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div 
              ref={heroRefInView}
              className={`space-y-8 transition-all duration-1000 ${
                heroInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
              }`}
            >
              <div>
                <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-6 animate-pulse-border">
                  <Sparkles className="w-4 h-4" />
                  🎉 Limited Time Offers - Up to 50% OFF
                </span>
                <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
                  Welcome to{' '}
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 animate-gradient-x">
                    Furaha Shop
                  </span>
                </h1>
                <p className="text-2xl opacity-90 mb-8 max-w-2xl leading-relaxed">
                  Where happiness meets shopping. Discover premium fashion, exclusive deals, and lightning-fast delivery across Kenya.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-6">
                <Link
                  to="/products"
                  className="group relative px-10 py-5 bg-white text-blue-600 rounded-2xl font-bold hover:shadow-2xl transition-all duration-500 hover:scale-105 flex items-center justify-center gap-3 overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    <ShoppingCart className="w-6 h-6" />
                    Start Shopping
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                  <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-2 transition-transform" />
                </Link>
                <Link
                  to="/categories"
                  className="group px-10 py-5 border-3 border-white/50 rounded-2xl font-bold hover:bg-white/10 hover:border-white transition-all duration-500 backdrop-blur-sm relative overflow-hidden"
                >
                  <span className="relative z-10">Explore Collections</span>
                  <div className="absolute inset-0 bg-white/5 transform -translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                </Link>
              </div>

              {/* Live Stats with Counter Animation */}
              <div className="grid grid-cols-3 gap-6 pt-12">
                {[
                  { value: '10K+', label: 'Happy Customers', color: 'text-yellow-300' },
                  { value: '5K+', label: 'Fashion Items', color: 'text-cyan-300' },
                  { value: '99%', label: 'Satisfaction Rate', color: 'text-pink-300' }
                ].map((stat, i) => (
                  <div key={i} className="text-center group cursor-pointer">
                    <div className={`text-4xl font-bold ${stat.color} mb-2 transition-all duration-500 group-hover:scale-110`}>
                      {stat.value}
                    </div>
                    <div className="text-sm opacity-80 transition-opacity group-hover:opacity-100">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div 
                className={`relative w-full h-[600px] rounded-3xl overflow-hidden shadow-2xl transform transition-all duration-1000 ${
                  heroInView ? 'rotate-0 opacity-100' : 'rotate-12 opacity-0'
                }`}
              >
                <img
                  src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Modern Shopping Experience"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/30 via-transparent to-purple-600/30"></div>
                
                {/* Parallax Effect Layers */}
                <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-r from-yellow-400/30 to-pink-400/30 rounded-full blur-xl animate-float"></div>
                <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-gradient-to-r from-cyan-400/30 to-blue-400/30 rounded-full blur-xl animate-float animation-delay-2000"></div>
              </div>
              
              {/* Floating Cards with Staggered Animation */}
              <div className="absolute -top-8 -left-8 animate-enter-left">
                <div className="bg-white p-6 rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                      <Truck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-green-600 font-bold text-lg">Free Shipping</div>
                      <div className="text-gray-800 text-sm">On orders over KES 2,000</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="absolute -bottom-8 -right-8 animate-enter-right">
                <div className="bg-white p-6 rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl">
                      <Tag className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-red-600 font-bold text-lg">30% OFF</div>
                      <div className="text-gray-800 text-sm">Summer Collection</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-scroll-indicator"></div>
          </div>
        </div>
      </section>

      {/* Enhanced Features Section with Staggered Animation */}
      <section ref={featuresRef} className="py-24 px-4 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className={`text-center mb-20 transition-all duration-1000 ${
            featuresInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          }`}>
            <span className="inline-block px-5 py-2.5 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-600 rounded-full font-semibold mb-6">
              ✨ Why Choose Us
            </span>
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Experience Shopping <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Reimagined</span>
            </h2>
            <p className="text-gray-600 text-xl max-w-3xl mx-auto leading-relaxed">
              We've curated every aspect of your fashion journey for maximum style and delight
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Truck,
                title: "Lightning Fast Delivery",
                desc: "Free shipping across Kenya within 24-48 hours",
                color: "from-blue-500 to-cyan-500",
                delay: 0
              },
              {
                icon: ShieldCheck,
                title: "100% Authentic",
                desc: "Genuine fashion brands with quality guarantee",
                color: "from-green-500 to-emerald-500",
                delay: 200
              },
              {
                icon: Gift,
                title: "Exclusive Rewards",
                desc: "Earn points and unlock special benefits",
                color: "from-purple-500 to-pink-500",
                delay: 400
              },
              {
                icon: Clock,
                title: "24/7 Support",
                desc: "Always here to help you shop with confidence",
                color: "from-orange-500 to-red-500",
                delay: 600
              }
            ].map((feature, index) => (
              <div 
                key={index}
                ref={featuresRef}
                className={`group relative p-8 rounded-3xl border-2 border-gray-100 hover:border-transparent transition-all duration-700 hover:shadow-2xl hover:-translate-y-3 ${
                  featuresInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                }`}
                style={{ transitionDelay: `${feature.delay}ms` }}
              >
                {/* Hover effect background */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-3xl"
                  style={{ 
                    background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                    backgroundImage: `linear-gradient(135deg, ${feature.color.replace('from-', '').replace('to-', '').split(' ').map(c => `var(--color-${c})`).join(', ')})`
                  }}
                >
                </div>
                
                <div className="relative z-10">
                  <div className={`w-20 h-20 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg`}>
                    <feature.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-white transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 group-hover:text-white/90 transition-colors duration-300 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
                
                {/* Animated underline */}
                <div className="absolute bottom-8 left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Categories Section with Parallax - UPDATED WITH CLOTHING IMAGES */}
      <section ref={categoriesRef} className="relative py-24 px-4 bg-gradient-to-b from-gray-50 via-white to-gray-50 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, #6366f1 2px, transparent 0)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto">
          <div className={`flex justify-between items-center mb-16 transition-all duration-1000 ${
            categoriesInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          }`}>
            <div>
              <span className="inline-block px-5 py-2.5 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-600 rounded-full font-semibold mb-4">
                🛍️ Shop Smart
              </span>
              <h2 className="text-5xl font-bold text-gray-900 mb-4">
                Explore Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Collections</span>
              </h2>
              <p className="text-gray-600 text-lg">Find exactly what you're looking for in our curated fashion categories</p>
            </div>
            <Link 
              to="/categories"
              className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-xl transition-all duration-300 hover:scale-105 hover:gap-4"
            >
              View All Categories
              <ChevronRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {loading ? (
              [...Array(8)].map((_, i) => (
                <div key={i} className="relative overflow-hidden">
                  <div className="bg-white rounded-3xl shadow-lg overflow-hidden animate-pulse">
                    <div className="h-64 bg-gradient-to-r from-gray-200 to-gray-300 animate-shimmer"></div>
                    <div className="p-8">
                      <div className="h-6 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Sample category data with proper clothing images
              [
                {
                  id: 'women-fashion',
                  name: 'Women Fashion',
                  description: 'Elegant dresses, trendy tops, stylish bottoms & accessories',
                  image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-pink-500 to-rose-500'
                },
                {
                  id: 'men-fashion',
                  name: 'Men Fashion',
                  description: 'Smart casuals, formal wear, streetwear & accessories',
                  image: 'https://images.unsplash.com/photo-1520975916090-3105956dac38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-blue-500 to-indigo-500'
                },
                {
                  id: 'kids-collection',
                  name: 'Kids Collection',
                  description: 'Cute outfits for babies, toddlers & children of all ages',
                  image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-yellow-500 to-orange-500'
                },
                {
                  id: 'sports-wear',
                  name: 'Sports & Active',
                  description: 'Performance wear for workouts, yoga & outdoor activities',
                  image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-green-500 to-emerald-500'
                },
                {
                  id: 'formal-wear',
                  name: 'Formal Wear',
                  description: 'Elegant suits, dresses & accessories for special occasions',
                  image: 'https://images.unsplash.com/photo-1598808503746-f34c53b9323b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-purple-500 to-violet-500'
                },
                {
                  id: 'casual-wear',
                  name: 'Casual Wear',
                  description: 'Comfortable everyday outfits for work and leisure',
                  image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-teal-500 to-cyan-500'
                },
                {
                  id: 'accessories',
                  name: 'Accessories',
                  description: 'Bags, jewelry, watches, belts & fashion accessories',
                  image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-amber-500 to-red-500'
                },
                {
                  id: 'footwear',
                  name: 'Footwear',
                  description: 'Shoes, sneakers, sandals & boots for all occasions',
                  image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                  color: 'from-gray-500 to-slate-500'
                }
              ].slice(0, 8).map((category, index) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  ref={categoriesRef}
                  className={`group relative block transition-all duration-700 ${
                    categoriesInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                  onMouseEnter={() => setHoveredCategory(category.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <div className="relative overflow-hidden rounded-3xl shadow-lg bg-white transform hover:-translate-y-4 transition-all duration-500 hover:shadow-2xl">
                    {/* Image Container with Hover Effect */}
                    <div className="relative h-64 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent z-10"></div>
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                      
                      {/* Hover Overlay */}
                      <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20"
                        style={{ 
                          background: `linear-gradient(135deg, ${category.color.replace('from-', '').replace('to-', '').split(' ').map(c => `var(--color-${c})`).join(', ')}/30)` 
                        }}
                      >
                      </div>
                      
                      {/* Category Tag */}
                      <div className="absolute top-4 left-4 z-30">
                        <div className={`px-4 py-2 bg-gradient-to-r ${category.color} text-white rounded-full text-sm font-bold shadow-lg transform -rotate-3 group-hover:rotate-0 transition-transform duration-300`}>
                          {category.name.split(' ')[0]}
                        </div>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-8">
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300 flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${category.color} transition-transform duration-300 ${
                          hoveredCategory === category.id ? 'scale-125' : ''
                        }`}></div>
                        {category.name}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-6">
                        {category.description}
                      </p>
                      
                      {/* Animated Button */}
                      <div className="flex items-center justify-between">
                        <span className="text-blue-600 font-semibold group-hover:text-purple-600 transition-colors">
                          Shop Now
                        </span>
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${category.color} flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                          hoveredCategory === category.id ? 'scale-110' : ''
                        }`}>
                          <ArrowRight className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Shine Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Enhanced Featured Products Section */}
      <section ref={productsRef} className="relative py-24 px-4 bg-white overflow-hidden">
        {/* Floating Elements */}
        <div className="absolute top-1/4 left-4 w-32 h-32 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-4 w-48 h-48 bg-gradient-to-r from-pink-400/20 to-red-400/20 rounded-full blur-3xl animate-float animation-delay-2000"></div>

        <div className="relative max-w-7xl mx-auto">
          <div className={`text-center mb-20 transition-all duration-1000 ${
            productsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          }`}>
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-700 rounded-full font-semibold mb-6">
              <TrendingUp className="w-5 h-5" />
              🔥 Trending Now
            </span>
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Featured <span className="bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">Fashion</span>
            </h2>
            <p className="text-gray-600 text-xl max-w-2xl mx-auto">
              Discover our most loved fashion items, carefully selected for quality and style
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="relative">
                  <div className="bg-white rounded-3xl shadow-lg overflow-hidden animate-pulse">
                    <div className="h-72 bg-gradient-to-r from-gray-200 to-gray-300 animate-shimmer"></div>
                    <div className="p-6">
                      <div className="h-5 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded mb-6 w-2/3"></div>
                      <div className="h-12 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              featuredProducts.map((product, index) => (
                <div
                  key={product.id}
                  ref={productsRef}
                  className={`group relative transition-all duration-700 ${
                    productsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
                  }`}
                  style={{ transitionDelay: `${index * 150}ms` }}
                  onMouseEnter={() => setHoveredProduct(product.id)}
                  onMouseLeave={() => setHoveredProduct(null)}
                >
                  <div className="relative bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-3">
                    {/* Image Container */}
                    <Link to={`/products/${product.product_id}`} className="block">
                      <div className="relative h-72 overflow-hidden">
                        {/* Main Image */}
                        <img
                          src={product.main_image || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          loading="lazy"
                        />
                        
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        
                        {/* Discount Badge with Animation */}
                        {product.discount_price && (
                          <div className="absolute top-6 right-6">
                            <div className="relative">
                              <div className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full font-bold shadow-xl transform -rotate-12 group-hover:rotate-0 transition-transform duration-300">
                                -{product.get_discount_percentage}%
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-full blur opacity-50 animate-ping"></div>
                            </div>
                          </div>
                        )}
                        
                        {/* Quick View Button - Appears on Hover */}
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                          <button className="px-8 py-3 bg-white text-gray-900 font-bold rounded-full shadow-xl hover:bg-gray-50 transition-colors duration-300 transform hover:scale-105">
                            Quick View
                          </button>
                        </div>
                        
                        {/* Wishlist Button */}
                        <button className="absolute top-6 left-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                          <div className="p-3 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors duration-300 shadow-lg">
                            <Heart className="w-5 h-5 text-gray-700 hover:text-red-500 transition-colors" />
                          </div>
                        </button>
                      </div>
                    </Link>
                    
                    {/* Product Details */}
                    <div className="p-8">
                      <Link to={`/products/${product.product_id}`}>
                        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      
                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 transition-all duration-300 ${
                                i < Math.floor(product.rating)
                                  ? 'text-yellow-400 fill-current group-hover:scale-110'
                                  : 'text-gray-300'
                              }`}
                              style={{ transitionDelay: `${i * 50}ms` }}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          ({product.review_count || '0'} reviews)
                        </span>
                      </div>
                      
                      {/* Price */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-baseline gap-3">
                          <span className="text-2xl font-bold text-gray-900">
                            KES {(product.discount_price || product.price).toLocaleString()}
                          </span>
                          {product.discount_price && (
                            <span className="text-lg text-gray-500 line-through">
                              KES {product.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                        
                        {/* Stock Indicator */}
                        <div className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${
                            product.stock_quantity > 10 ? 'bg-green-500' : 'bg-yellow-500'
                          } animate-pulse`}></div>
                          <span className="text-sm text-gray-600">
                            {product.stock_quantity > 10 ? 'In Stock' : 'Low Stock'}
                          </span>
                        </div>
                      </div>
                      
                      {/* Add to Cart Button with Hover Effect */}
                      <button className={`w-full py-4 rounded-xl font-bold transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl relative overflow-hidden group/btn ${
                        hoveredProduct === product.id 
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600' 
                          : 'bg-gradient-to-r from-gray-900 to-gray-800'
                      }`}>
                        <span className="relative z-10 flex items-center justify-center gap-3 text-white">
                          <ShoppingCart className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                          {hoveredProduct === product.id ? 'Add to Cart' : 'Buy Now'}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 transform -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500"></div>
                      </button>
                    </div>
                    
                    {/* Shimmer Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* View All Products Button with Animation */}
          <div className={`text-center mt-16 transition-all duration-1000 ${
            productsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          }`}>
            <Link
              to="/products"
              className="group inline-flex items-center gap-4 px-12 py-5 border-2 border-blue-600 text-blue-600 rounded-2xl font-bold hover:bg-blue-50 transition-all duration-500 hover:scale-105 hover:gap-6 shadow-lg hover:shadow-xl"
            >
              <span>View All Products</span>
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
            </Link>
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section with Parallax */}
      <section ref={ctaRef} className="relative py-32 px-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] opacity-10 bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/30 via-transparent to-purple-600/30"></div>
          
          {/* Floating Particles */}
          {[...Array(30)].map((_, i) => (
            <div 
              key={i}
              className="absolute w-1 h-1 bg-white/40 rounded-full animate-star"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`
              }}
            />
          ))}
        </div>

        <div className={`relative max-w-6xl mx-auto text-center space-y-12 transition-all duration-1000 ${
          ctaInView ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}>
          <div>
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-8">
              <Zap className="w-4 h-4" />
              ⚡ Don't Miss Out
            </span>
            <h2 className="text-6xl md:text-7xl font-bold mb-8 leading-tight">
              Ready to Experience{' '}
              <span className="bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent animate-gradient-x">
                Premium Shopping?
              </span>
            </h2>
            <p className="text-2xl opacity-90 max-w-3xl mx-auto leading-relaxed">
              Join thousands of satisfied customers who trust us for quality, convenience, and exceptional service
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/products"
              className="group relative px-12 py-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl font-bold hover:shadow-2xl transition-all duration-500 hover:scale-105 inline-flex items-center justify-center gap-4 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-4">
                <ShoppingCart className="w-7 h-7" />
                Start Shopping Now
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
              <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-2 transition-transform" />
            </Link>
            <Link
              to="/signup"
              className="group px-12 py-6 border-3 border-white/30 rounded-2xl font-bold hover:bg-white/10 transition-all duration-500 backdrop-blur-sm relative overflow-hidden"
            >
              <span className="relative z-10">Create Free Account</span>
              <div className="absolute inset-0 bg-white/5 transform -translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
            </Link>
          </div>
          
          {/* Trust Indicators */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto pt-12">
            {[
              { icon: ShieldCheck, text: 'Secure Payments' },
              { icon: Award, text: 'Award Winning' },
              { icon: Truck, text: 'Fast Delivery' }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-center gap-3 opacity-80 hover:opacity-100 transition-opacity duration-300">
                <item.icon className="w-5 h-5" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Newsletter Section */}
      <section ref={newsletterRef} className="py-24 px-4 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-4xl mx-auto">
          <div 
            className={`bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-1000 ${
              newsletterInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
            }`}
          >
            <div className="grid md:grid-cols-2 gap-0">
              {/* Left Side - Visual */}
              <div className="relative bg-gradient-to-br from-blue-500 to-purple-500 p-12">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full animate-blob"></div>
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full animate-blob animation-delay-2000"></div>
                </div>
                
                <div className="relative z-10 text-white">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-8">
                    <Mail className="w-10 h-10" />
                  </div>
                  
                  <h3 className="text-3xl font-bold mb-6">
                    Stay Ahead of Fashion Trends
                  </h3>
                  
                  <ul className="space-y-4">
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span>Exclusive member-only fashion deals</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span>Early access to new collections</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span>Personalized style recommendations</span>
                    </li>
                  </ul>
                </div>
              </div>
              
              {/* Right Side - Form */}
              <div className="p-12">
                <div className="space-y-8">
                  <div>
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                      Join Our Style Community
                    </h2>
                    <p className="text-gray-600">
                      Be the first to know about exclusive fashion offers, new arrivals, and style tips.
                    </p>
                  </div>
                  
                  <form onSubmit={handleSubscribe} className="space-y-6">
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full px-6 py-5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-300"
                        required
                      />
                      <Mail className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={subscribed}
                      className={`w-full py-5 rounded-xl font-bold transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl relative overflow-hidden group ${
                        subscribed 
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                      }`}
                    >
                      <span className="relative z-10 flex items-center justify-center gap-3 text-white">
                        {subscribed ? (
                          <>
                            <CheckCircle className="w-6 h-6" />
                            Successfully Subscribed!
                          </>
                        ) : (
                          <>
                            <Zap className="w-5 h-5" />
                            Subscribe Now
                          </>
                        )}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                    </button>
                    
                    {subscribed && (
                      <div className="text-center text-green-600 animate-fade-in">
                        <p className="flex items-center justify-center gap-2">
                          <CheckCircle className="w-5 h-5" />
                          Welcome to the Furaha fashion family! Check your email for a special welcome gift.
                        </p>
                      </div>
                    )}
                    
                    <p className="text-sm text-gray-500 text-center">
                      By subscribing, you agree to our Privacy Policy. No spam, ever.
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Animation Styles */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        
        @keyframes float-particles {
          0%, 100% {
            transform: translateY(0) translateX(0);
          }
          25% {
            transform: translateY(-20px) translateX(10px);
          }
          50% {
            transform: translateY(-10px) translateX(-10px);
          }
          75% {
            transform: translateY(-30px) translateX(5px);
          }
        }
        
        @keyframes gradient-x {
          0%, 100% {
            background-size: 200% 200%;
            background-position: left center;
          }
          50% {
            background-size: 200% 200%;
            background-position: right center;
          }
        }
        
        @keyframes scroll-indicator {
          0% {
            transform: translateY(0);
            opacity: 0.4;
          }
          50% {
            transform: translateY(10px);
            opacity: 1;
          }
          100% {
            transform: translateY(0);
            opacity: 0.4;
          }
        }
        
        @keyframes enter-left {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes enter-right {
          from {
            opacity: 0;
            transform: translateX(50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes star {
          0%, 100% {
            opacity: 0;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
        
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
        
        @keyframes pulse-border {
          0%, 100% {
            border-color: rgba(255, 255, 255, 0.3);
          }
          50% {
            border-color: rgba(255, 255, 255, 0.6);
          }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-float-particles {
          animation: float-particles 5s ease-in-out infinite;
        }
        
        .animate-gradient-x {
          animation: gradient-x 3s ease infinite;
          background-size: 200% 200%;
        }
        
        .animate-scroll-indicator {
          animation: scroll-indicator 2s ease-in-out infinite;
        }
        
        .animate-star {
          animation: star 3s ease-in-out infinite;
        }
        
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
          background: linear-gradient(to right, #f0f0f0 8%, #e0e0e0 18%, #f0f0f0 33%);
          background-size: 1000px 100%;
        }
        
        .animate-pulse-border {
          animation: pulse-border 2s ease-in-out infinite;
          border: 2px solid;
        }
        
        .animate-enter-left {
          animation: enter-left 0.8s ease-out;
        }
        
        .animate-enter-right {
          animation: enter-right 0.8s ease-out;
        }
        
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        /* Smooth scroll behavior */
        html {
          scroll-behavior: smooth;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 10px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #6366f1, #8b5cf6);
          border-radius: 5px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #4f46e5, #7c3aed);
        }
      `}</style>
    </div>
  );
}