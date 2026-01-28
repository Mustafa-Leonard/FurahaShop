import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Linkedin, Youtube } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-text_light mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">Furaha Shop</h3>
            <p className="text-gray-300 mb-4">
              Your trusted online marketplace for quality products at great prices.
            </p>
            <div className="flex space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <Facebook className="w-5 h-5 text-gray-300 hover:text-primary-400 cursor-pointer transition" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                <Twitter className="w-5 h-5 text-gray-300 hover:text-primary-400 cursor-pointer transition" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                <Instagram className="w-5 h-5 text-gray-300 hover:text-secondary-400 cursor-pointer transition" />
              </a>
              <a href="https://wa.me/254112681600" target="_blank" rel="noopener noreferrer">
                <FaWhatsapp className="w-5 h-5 text-gray-300 hover:text-green-500 cursor-pointer transition" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-300">
              <li><Link to="/" className="hover:text-text_light transition">Home</Link></li>
              <li><Link to="/products" className="hover:text-text_light transition">Products</Link></li>
              <li><Link to="/categories" className="hover:text-text_light transition">Categories</Link></li>
              <li><Link to="/about" className="hover:text-text_light transition">About Us</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2 text-gray-300">
              <li><Link to="/contact" className="hover:text-text_light transition">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-text_light transition">FAQ</Link></li>
              <li><Link to="/shipping" className="hover:text-text_light transition">Shipping Info</Link></li>
              <li><Link to="/returns" className="hover:text-text_light transition">Returns</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-center space-x-2">
                <Mail className="w-5 h-5" />
                <span>agnesfuraha372@gmail.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-5 h-5" />
                <span>+254 112681600</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-5 h-5 mt-1" />
                <span>123 Shopping Street, City, Country</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <h5 className="font-semibold mb-2">About</h5>
              <Link to="/about" className="text-gray-300 hover:text-text_light transition">Our Story</Link>
            </div>
            <div>
              <h5 className="font-semibold mb-2">Legal</h5>
              <div className="space-y-1 text-gray-300">
                <Link to="/terms" className="block hover:text-text_light transition">Terms & Conditions</Link>
                <Link to="/privacy" className="block hover:text-text_light transition">Privacy Policy</Link>
              </div>
            </div>
            <div>
              <h5 className="font-semibold mb-2">Payment Methods</h5>
              <p className="text-gray-300">💳 Visa • M-Pesa • PayPal • Bank Transfer</p>
            </div>
          </div>

          <div className="text-center text-gray-400 pt-4 border-t border-gray-700">
            <p>&copy; {currentYear} Furaha Shop. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
