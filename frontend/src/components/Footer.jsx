import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, Twitter, Instagram, Mail, Phone, MapPin, 
  Linkedin, Youtube, Heart, Shield, Truck, CreditCard,
  Gift, Sparkles, Award, ChevronRight, CheckCircle
} from 'lucide-react';
import { FaWhatsapp, FaMoneyBillWave } from 'react-icons/fa';
import { SiVisa, SiMastercard, SiPaypal } from 'react-icons/si';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [hoveredSocial, setHoveredSocial] = useState(null);

  const currentYear = new Date().getFullYear();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      console.log('Subscribed:', email);
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  const socialLinks = [
    { icon: Facebook, label: 'Facebook', color: 'hover:text-blue-500', href: 'https://facebook.com/furahastore' },
    { icon: Instagram, label: 'Instagram', color: 'hover:text-pink-500', href: 'https://instagram.com/furahastore' },
    { icon: Twitter, label: 'Twitter', color: 'hover:text-sky-400', href: 'https://twitter.com/furahastore' },
    { icon: FaWhatsapp, label: 'WhatsApp', color: 'hover:text-green-500', href: 'https://wa.me/254112681600' },
    { icon: Linkedin, label: 'LinkedIn', color: 'hover:text-blue-600', href: 'https://linkedin.com/company/furahastore' },
    { icon: Youtube, label: 'YouTube', color: 'hover:text-red-500', href: 'https://youtube.com/furahastore' },
  ];

  const features = [
    { icon: Truck, text: 'Free Delivery in Nairobi', highlight: 'On orders over KSh 2,000' },
    { icon: Shield, text: 'Secure Payments', highlight: '100% Protected' },
    { icon: Gift, text: 'Loyalty Rewards', highlight: 'Earn points on every purchase' },
    { icon: Award, text: 'Quality Guarantee', highlight: '30-Day Returns' },
  ];

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-gray-900 via-gray-900 to-gray-950 text-gray-300">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-gradient-to-tr from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl" />

      {/* Feature badges */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group relative p-4 rounded-2xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-800 hover:border-purple-500/30 transition-all duration-300 hover:scale-[1.02]"
            >
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 group-hover:from-purple-500/30 group-hover:to-pink-500/30 transition-colors">
                  <feature.icon className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="font-semibold text-white mb-1">{feature.text}</p>
                  <p className="text-sm text-gray-400">{feature.highlight}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8 pb-12 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand + Description + Social */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 animate-pulse" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                  Furaha Shop
                </h3>
                <p className="text-sm text-gray-400">Your Happiness, Our Promise</p>
              </div>
            </div>
            
            <p className="text-gray-400 mb-8 leading-relaxed max-w-md text-lg">
              Bringing joy to your doorstep with quality products and exceptional service across Kenya. 
              We're not just a store, we're your shopping partner.
            </p>

            <div className="mb-8">
              <h5 className="text-gray-300 font-medium mb-4 flex items-center gap-2">
                <span>Follow Our Journey</span>
                <Heart className="w-4 h-4 text-pink-400 animate-pulse" />
              </h5>
              <div className="flex items-center gap-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={`relative p-2.5 rounded-xl bg-gray-800/50 backdrop-blur-sm border border-gray-700 
                      ${social.color} transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-current/20
                      ${hoveredSocial === index ? 'scale-110 shadow-lg' : ''}`}
                    onMouseEnter={() => setHoveredSocial(index)}
                    onMouseLeave={() => setHoveredSocial(null)}
                  >
                    {React.createElement(social.icon, { size: 20 })}
                    {hoveredSocial === index && (
                      <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap">
                        {social.label}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-white mb-5 tracking-wide flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-purple-400" />
                Quick Links
              </h4>
              <ul className="space-y-3.5">
                {['Home', 'Shop All', 'Categories', 'New Arrivals', 'Best Sellers'].map((item) => (
                  <li key={item}>
                    <Link 
                      to={`/${item.toLowerCase().replace(' ', '-')}`}
                      className="flex items-center gap-2 text-gray-400 hover:text-white hover:translate-x-1 transition-all duration-200 group"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-600 group-hover:bg-purple-400 transition-colors" />
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-gray-800">
              <h5 className="text-gray-300 font-medium mb-4">Shopping Guide</h5>
              <ul className="space-y-3 text-sm">
                <li><Link to="/size-guide" className="text-gray-400 hover:text-white transition-colors">Size Guide</Link></li>
                <li><Link to="/care-guide" className="text-gray-400 hover:text-white transition-colors">Care Guide</Link></li>
                <li><Link to="/gift-cards" className="text-gray-400 hover:text-white transition-colors">Gift Cards</Link></li>
              </ul>
            </div>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-5 tracking-wide flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-400" />
              Customer Care
            </h4>
            <ul className="space-y-3.5">
              {['FAQs', 'Shipping & Delivery', 'Returns & Refunds', 'Track Order', 'Contact Us'].map((item) => (
                <li key={item}>
                  <Link 
                    to={`/${item.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                    className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 group"
                  >
                    <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                      <ChevronRight className="w-3 h-3" />
                    </div>
                    {item}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Business Hours */}
            <div className="mt-8 pt-6 border-t border-gray-800">
              <p className="text-gray-300 font-medium mb-2">Business Hours</p>
              <p className="text-sm text-gray-400">Mon - Sat: 8:00 AM - 9:00 PM</p>
              <p className="text-sm text-gray-400">Sun: 10:00 AM - 7:00 PM</p>
            </div>
          </div>

          {/* Contact + Newsletter */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
              <h4 className="text-lg font-semibold text-white mb-5 tracking-wide flex items-center gap-2">
                <Mail className="w-5 h-5 text-cyan-400" />
                Stay Connected
              </h4>
              
              <div className="space-y-6 mb-8">
                <div className="flex items-center gap-3 group">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
                    <Mail className="w-5 h-5 text-cyan-400" />
                  </div>
                  <a 
                    href="mailto:agnesfuraha372@gmail.com" 
                    className="text-gray-400 hover:text-white transition-colors group-hover:translate-x-1 duration-200"
                  >
                    agnesfuraha372@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-3 group">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20">
                    <Phone className="w-5 h-5 text-green-400" />
                  </div>
                  <a 
                    href="tel:+254112681600" 
                    className="text-gray-400 hover:text-white transition-colors group-hover:translate-x-1 duration-200"
                  >
                    +254 112 681 600
                  </a>
                </div>
                <div className="flex items-start gap-3 group">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 mt-1">
                    <MapPin className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-gray-400 group-hover:text-white transition-colors">
                    123 Shopping Street, Nairobi, Kenya
                    <span className="block text-sm text-gray-500 mt-1">Visit our flagship store</span>
                  </span>
                </div>
              </div>

              {/* Newsletter */}
              <div>
                <p className="text-sm text-gray-400 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Subscribe for exclusive offers & early access
                </p>
                <form onSubmit={handleSubscribe} className="space-y-3">
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full px-4 py-3.5 bg-gray-900 border border-gray-700 rounded-xl text-gray-200 placeholder-gray-500 
                        focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all duration-300"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={subscribed}
                    className={`w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-medium transition-all duration-300
                      ${subscribed 
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
                        : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white hover:shadow-lg hover:shadow-purple-500/25'
                      }`}
                  >
                    {subscribed ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Subscribed!
                      </>
                    ) : (
                      <>
                        <Mail className="w-5 h-5" />
                        Join Our Community
                      </>
                    )}
                  </button>
                </form>
                <p className="text-xs text-gray-500 mt-3">
                  By subscribing, you agree to our Privacy Policy
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800 bg-gray-950/70 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            {/* Payment Methods */}
            <div className="flex items-center gap-6">
              <p className="text-gray-400 font-medium">We Accept:</p>
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-gray-800/50">
                  <SiVisa className="w-8 h-8 text-blue-500" />
                </div>
                <div className="p-2 rounded-lg bg-gray-800/50">
                  <SiMastercard className="w-8 h-8 text-red-500" />
                </div>
                <div className="p-2 rounded-lg bg-gray-800/50">
                  <FaMoneyBillWave className="w-8 h-8 text-green-500" />
                </div>
                <div className="p-2 rounded-lg bg-gray-800/50">
                  <SiPaypal className="w-8 h-8 text-blue-400" />
                </div>
                <div className="p-2 rounded-lg bg-gray-800/50">
                  <CreditCard className="w-8 h-8 text-purple-400" />
                </div>
              </div>
            </div>

            {/* Policies */}
            <div className="flex flex-wrap gap-6 text-sm">
              {['Terms & Conditions', 'Privacy Policy', 'Cookie Policy', 'Accessibility'].map((item) => (
                <Link 
                  key={item} 
                  to={`/${item.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                  className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <div className="w-1 h-1 rounded-full bg-gray-600 group-hover:bg-cyan-400 transition-colors" />
                  {item}
                </Link>
              ))}
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-gray-500">
            <p className="flex items-center gap-2">
              Made with <Heart className="w-4 h-4 text-pink-400 fill-current animate-pulse" /> in Kenya
            </p>
            <p>&copy; {currentYear} Furaha Shop. All rights reserved.</p>
            <p className="text-gray-400">
              <span className="text-green-400 font-medium">Proudly Kenyan</span> • 🇰🇪
            </p>
          </div>
        </div>
      </div>

      {/* Back to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 p-3 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl hover:shadow-purple-500/30 transition-all duration-300 hover:scale-110 z-50"
        aria-label="Back to top"
      >
        <ChevronRight className="w-5 h-5 rotate-270" />
      </button>
    </footer>
  );
}