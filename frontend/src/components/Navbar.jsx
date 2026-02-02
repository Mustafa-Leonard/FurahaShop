import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { 
  ShoppingCart, 
  Menu, 
  X, 
  ChevronDown, 
  Sun, 
  Moon, 
  Search, 
  User, 
  Package,
  Settings,
  LogOut,
  Home,
  Tag,
  Grid,
  Mail,
  Bell,
  Sparkles,
  Heart,
  ShoppingBag,
  HelpCircle,
  Star,
  CreditCard,
  Truck,
  LogIn
} from 'lucide-react';
import useDarkMode from '../hooks/useDarkMode';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [announcementHeight, setAnnouncementHeight] = useState(0);

  const announcementRef = useRef(null);
  
  // Safely get auth context
  const authContext = useAuth();
  const { user, logout, isAuthenticated } = authContext || { user: null, logout: async () => {}, isAuthenticated: false };
  
  // Safely get cart context
  const cartContext = useCart();
  const { totalItems = 0 } = cartContext || {};
  
  const navigate = useNavigate();
  const location = useLocation();
  const [isDarkMode, toggleDarkMode] = useDarkMode();
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  // Check if we're in customer UI (not admin/vendor dashboards)
  const isCustomerUI = !location.pathname.startsWith('/admin') && 
                       !location.pathname.startsWith('/vendor') &&
                       !location.pathname.startsWith('/dashboard');

  const handleLogout = async () => {
    try {
      await logout();
      setDropdownOpen(false);
      setIsOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      // Still navigate even if logout fails
      setDropdownOpen(false);
      setIsOpen(false);
      navigate('/');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
      setSearchQuery('');
      setSearchOpen(false);
      setIsOpen(false); // Close mobile menu if open
    }
  };

  // Handle search from URL params on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchParam = urlParams.get('q') || urlParams.get('search');
    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [location.search]);

  useEffect(() => {
    if (announcementRef.current) {
      setAnnouncementHeight(announcementRef.current.offsetHeight);
    }
  }, [isCustomerUI]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Products', href: '/products', icon: ShoppingBag },
    { label: 'Categories', href: '/categories', icon: Grid },
    { label: 'Deals', href: '/deals', icon: Tag },
    { label: 'Contact', href: '/contact', icon: Mail },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Enhanced Top Announcement Bar - Only in Customer UI */}
      {isCustomerUI && (
        <div 
          ref={announcementRef}
          className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white px-4 fixed w-full z-50"
        >
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span className="font-medium text-xs md:text-sm">🎉 Welcome to Furaha Shop</span>
              <Sparkles className="w-3 h-3 animate-pulse" />
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1">
                <Truck className="w-3 h-3 text-yellow-300" />
                <span className="font-semibold">FREE DELIVERY</span>
                <span className="hidden sm:inline">on orders over KES 2,000</span>
              </div>
              <span className="hidden md:inline">|</span>
              <div className="hidden md:flex items-center gap-1">
                <CreditCard className="w-3 h-3 text-green-300" />
                <span>Secure Payments</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Main Navbar */}
      <nav 
        className={`fixed left-0 right-0 z-40 transition-all duration-500 ${
          scrolled 
            ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-lg' 
            : 'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800'
        }`}
        style={{ top: isCustomerUI ? announcementHeight : 0 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo Section - Medium Size */}
            <div className="flex items-center space-x-3">
              <Link 
                to="/" 
                className="flex items-center space-x-3 group"
              >
                {/* Animated Logo Container - Reduced Size */}
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    <ShoppingBag className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full border-2 border-white dark:border-gray-900 animate-ping-slow"></div>
                </div>
                
                {/* Logo Text with Gradient - Medium Size */}
                <div className="flex flex-col">
                  <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-tight">
                    Furaha Shop
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium tracking-wider">
                    Premium Shopping
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links - Spaced Out (Only in Customer UI) */}
            {isCustomerUI && (
              <div className="hidden lg:flex items-center space-x-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`flex items-center space-x-2 px-5 py-3 rounded-xl transition-all duration-300 ${
                      isActive(link.href)
                        ? 'text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg'
                        : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    <span className="font-semibold text-base">{link.label}</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Right Side Actions */}
            <div className="flex items-center space-x-2">
              {/* Compact Search Bar (Desktop) - Only in Customer UI */}
              {isCustomerUI && (
                <div className="hidden md:block relative" ref={searchRef}>
                  <div className="relative">
                    <form onSubmit={handleSearch}>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSearch(e);
                          }
                        }}
                        placeholder="Search products..."
                        className="w-64 px-4 pl-10 py-2.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 text-sm"
                      />
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </form>
                  </div>
                </div>
              )}

              {/* Mobile Search Button - Small Icon */}
              {isCustomerUI && (
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="md:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}

              {/* Theme Toggle - Small Icon */}
              <button
                onClick={toggleDarkMode}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 group"
                aria-label="Toggle theme"
              >
                {isDarkMode ? (
                  <Sun className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                ) : (
                  <Moon className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                )}
              </button>

              {/* Wishlist - Small Icon */}
              {isCustomerUI && (
                <Link 
                  to="/wishlist" 
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 relative group"
                >
                  <Heart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow group-hover:scale-125 transition-transform">
                    0
                  </span>
                </Link>
              )}

              {/* Cart - Small Icon */}
              {isCustomerUI && (
                <Link 
                  to="/cart" 
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 relative group"
                >
                  <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  {totalItems > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center shadow-lg group-hover:scale-125 transition-transform px-1">
                      {totalItems > 99 ? '99+' : totalItems}
                    </span>
                  )}
                </Link>
              )}

              {/* Help/Support - Small Icon */}
              {isCustomerUI && (
                <Link 
                  to="/help" 
                  className="hidden lg:block p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300"
                >
                  <HelpCircle className="w-5 h-5" />
                </Link>
              )}

              {/* Auth Section - SHOW LOGIN/REGISTER ONLY IN CUSTOMER UI WHEN NOT LOGGED IN */}
              {isCustomerUI && (
                <div className="relative" ref={dropdownRef}>
                  {isAuthenticated ? (
                    <>
                      {/* User Profile Button - ALWAYS VISIBLE WHEN LOGGED IN */}
                      <button
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300 group"
                      >
                        <div className="relative">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                            {user?.first_name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full border border-white dark:border-gray-900"></div>
                        </div>
                        <div className="hidden lg:block text-left">
                          <p className="font-bold text-gray-900 dark:text-white text-sm truncate max-w-[120px]">
                            Hi, {user?.first_name?.split(' ')[0] || user?.username?.split(' ')[0] || 'User'}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-[120px]">
                            {user?.user_type === 'admin' ? 'Admin' : 
                             user?.user_type === 'vendor' ? 'Vendor' : 
                             'Member'}
                          </p>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-600 dark:text-gray-400 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Compact Dropdown Menu */}
                      {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 animate-dropdown">
                          {/* User Info Header */}
                          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900">
                            <div className="flex items-center space-x-4">
                              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                                {user?.first_name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-lg text-gray-900 dark:text-white truncate">
                                  {user?.first_name || user?.username || 'User'}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 truncate mt-0.5">
                                  {user?.email || 'No email'}
                                </p>
                                <div className="flex items-center gap-1.5 mt-2">
                                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                    {user?.user_type === 'admin' ? 'Admin User' : 
                                     user?.user_type === 'vendor' ? 'Verified Vendor' : 
                                     'Premium Member'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Compact Menu Items */}
                          <div className="py-3">
                            <div className="grid grid-cols-2 gap-2 mb-4 px-4">
                              <Link
                                to={user?.user_type === 'admin' ? '/admin' : 
                                    user?.user_type === 'vendor' ? '/vendor' : 
                                    '/dashboard'}
                                className="flex flex-col items-center p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-300 group/action"
                                onClick={() => setDropdownOpen(false)}
                              >
                                <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-1.5 group-hover/action:scale-110 transition-transform" />
                                <span className="text-sm font-medium">Dashboard</span>
                              </Link>
                              <Link
                                to="/orders"
                                className="flex flex-col items-center p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors duration-300 group/action"
                                onClick={() => setDropdownOpen(false)}
                              >
                                <Package className="w-5 h-5 text-green-600 dark:text-green-400 mb-1.5 group-hover/action:scale-110 transition-transform" />
                                <span className="text-sm font-medium">Orders</span>
                              </Link>
                            </div>

                            {/* Compact Menu List */}
                            <div className="space-y-1 px-2">
                              <Link
                                to="/profile"
                                className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-300"
                                onClick={() => setDropdownOpen(false)}
                              >
                                <User className="w-4 h-4" />
                                <span className="text-sm font-medium">My Profile</span>
                              </Link>
                              <Link
                                to="/wishlist"
                                className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-300"
                                onClick={() => setDropdownOpen(false)}
                              >
                                <Heart className="w-4 h-4 text-red-500" />
                                <span className="text-sm font-medium">Wishlist</span>
                              </Link>
                            </div>

                            {/* Compact Logout Button */}
                            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 px-2">
                              <button
                                onClick={handleLogout}
                                className="flex items-center justify-center space-x-2 w-full px-3 py-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-medium hover:shadow-md hover:scale-105 transition-all duration-300"
                              >
                                <LogOut className="w-4 h-4" />
                                <span className="text-sm">Logout</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    // LOGIN/REGISTER BUTTONS - ALWAYS VISIBLE IN CUSTOMER UI WHEN NOT LOGGED IN
                    <div className="flex items-center space-x-2">
                      {/* Desktop Login/Register Buttons - Compact */}
                      <div className="hidden md:flex items-center space-x-2">
                        <Link
                          to="/login"
                          className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium text-sm transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg group"
                        >
                          <LogIn className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          <span>Login</span>
                        </Link>
                        <Link
                          to="/register"
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium text-sm hover:from-blue-700 hover:to-purple-700 hover:shadow-lg hover:scale-105 transition-all duration-300 shadow group"
                        >
                          <User className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          <span>Sign Up</span>
                        </Link>
                      </div>
                      
                      {/* Mobile Login/Register Icons - Small */}
                      <div className="md:hidden flex items-center space-x-1">
                        <Link
                          to="/login"
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 group"
                          title="Login"
                        >
                          <LogIn className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </Link>
                        <Link
                          to="/register"
                          className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 group"
                          title="Sign Up"
                        >
                          <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Menu Button - Small */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar - Compact (Only in Customer UI) */}
          {isCustomerUI && searchOpen && (
            <div className="md:hidden pb-4 animate-slide-down" ref={searchRef}>
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch(e);
                    }
                  }}
                  placeholder="Search products..."
                  className="w-full px-4 pl-10 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 text-sm"
                  autoFocus
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-md hover:from-blue-600 hover:to-purple-600 transition-all duration-300 text-xs font-medium"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Mobile Menu - Compact */}
        {isOpen && (
          <div className="lg:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 animate-slide-down shadow-lg">
            <div className="px-4 py-6">
              {/* Show navigation links only in Customer UI */}
              {isCustomerUI && (
                <>
                  {/* User Info if authenticated */}
                  {isAuthenticated ? (
                    <div className="p-4 mb-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow">
                          {user?.first_name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900 dark:text-white truncate">
                            Hi, {user?.first_name?.split(' ')[0] || user?.username?.split(' ')[0] || 'User'}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                            {user?.email || 'No email'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Login/Register Promo for Mobile - Compact
                    <div className="p-4 mb-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white">
                      <h3 className="text-lg font-bold mb-2">Join Furaha Shop</h3>
                      <p className="text-sm mb-3 opacity-90">Sign up for exclusive deals</p>
                      <div className="flex gap-2">
                        <Link
                          to="/login"
                          className="flex-1 px-3 py-2 bg-white text-blue-600 rounded-md font-medium text-sm text-center hover:bg-blue-50 transition-colors"
                          onClick={() => setIsOpen(false)}
                        >
                          Login
                        </Link>
                        <Link
                          to="/register"
                          className="flex-1 px-3 py-2 bg-black/30 text-white rounded-md font-medium text-sm text-center hover:bg-black/40 transition-colors border border-white/30"
                          onClick={() => setIsOpen(false)}
                        >
                          Sign Up
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Mobile Navigation Links - Compact */}
                  <div className="space-y-2 mb-6">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                          isActive(link.href)
                            ? 'text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow'
                            : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                        onClick={() => setIsOpen(false)}
                      >
                        <link.icon className="w-5 h-5" />
                        <span className="font-medium text-base">{link.label}</span>
                      </Link>
                    ))}
                  </div>
                </>
              )}

              {/* Auth Links - Only show in Customer UI */}
              {isCustomerUI && (
                <>
                  {isAuthenticated ? (
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
                      <Link
                        to="/dashboard"
                        className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-300"
                        onClick={() => setIsOpen(false)}
                      >
                        <User className="w-5 h-5" />
                        <span className="font-medium text-base">Dashboard</span>
                      </Link>
                      <Link
                        to="/orders"
                        className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-300"
                        onClick={() => setIsOpen(false)}
                      >
                        <Package className="w-5 h-5" />
                        <span className="font-medium text-base">My Orders</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-300"
                      >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium text-base">Logout</span>
                      </button>
                    </div>
                  ) : (
                    // Already shown in the promo section above
                    null
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer for fixed navbar */}
      <div style={{ height: isCustomerUI ? announcementHeight + 80 : 80 }} />

      {/* Add custom animations */}
      <style>{`
        @keyframes dropdown {
          from {
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes ping-slow {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.2);
          }
        }
        
        .animate-dropdown {
          animation: dropdown 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        .animate-slide-down {
          animation: slideDown 0.3s ease-out;
        }
        
        .animate-ping-slow {
          animation: ping-slow 2s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}