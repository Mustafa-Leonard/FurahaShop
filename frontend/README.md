# Furaha Shopping - Frontend

A complete, modern e-commerce frontend built with **React**, **Tailwind CSS**, and **Vite**. This frontend consumes the Django REST backend API and provides a full-featured shopping experience.

## 🎨 Features

### Customer Features
- 🔐 **User Authentication** - Login/Register with role-based access
- 🛍️ **Product Browsing** - Browse products with filtering and sorting
- 🔍 **Product Search** - Search products by name, category, price
- 🛒 **Shopping Cart** - Add/remove items, manage quantities
- 💳 **Checkout** - Multi-step checkout with shipping & billing
- 📦 **Order Management** - View orders, track status
- ⭐ **Reviews & Ratings** - Leave product reviews
- ❤️ **Wishlist** - Save favorite products
- 👤 **User Dashboard** - Profile management, order history

### Vendor Features
- 📊 **Vendor Dashboard** - Sales analytics and statistics
- 📦 **Product Management** - Add, edit, delete products
- 📋 **Order Management** - View and manage vendor orders
- 💹 **Analytics** - Sales trends and performance metrics

### Admin Features
- 👥 **User Management** - Manage all users and roles
- 📊 **Admin Dashboard** - Platform-wide analytics
- 📈 **Reports** - Revenue, sales, and customer metrics
- ⚙️ **System Management** - Configuration and settings

## 🛠️ Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **React Router v6** - Client-side routing
- **Lucide React** - Icon library
- **JavaScript (ES6+)** - Modern JavaScript

## 📦 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx         # Navigation bar
│   │   └── Footer.jsx         # Footer component
│   ├── context/
│   │   ├── AuthContext.jsx    # Authentication state
│   │   └── CartContext.jsx    # Shopping cart state
│   ├── pages/
│   │   ├── Home.jsx           # Home page
│   │   ├── Products.jsx       # Products listing
│   │   ├── ProductDetail.jsx  # Product details
│   │   ├── Cart.jsx           # Shopping cart
│   │   ├── Checkout.jsx       # Checkout process
│   │   ├── Login.jsx          # Login page
│   │   ├── Register.jsx       # Registration page
│   │   ├── Dashboard.jsx      # User dashboard
│   │   ├── OrderDetail.jsx    # Order details
│   │   ├── VendorDashboard.jsx# Vendor dashboard
│   │   └── AdminDashboard.jsx # Admin dashboard
│   ├── utils/
│   │   └── api.js             # API utilities and endpoints
│   ├── App.jsx                # Main app component
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── public/
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Backend API running on http://localhost:8000

### Installation

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 🔗 API Integration

The frontend communicates with the Django REST backend API. Key endpoints configured in `src/utils/api.js`:

- **Authentication** - Login, Register, Logout
- **Products** - Browse, Search, Filter
- **Cart** - Add, Update, Remove items
- **Orders** - Create, View, Track
- **Dashboard** - User stats, Order history
- **Vendor** - Dashboard, Products, Orders
- **Admin** - Users, Orders, Analytics

## 🎨 UI/UX Components

### Layout Components
- **Navbar** - Sticky navigation with user menu
- **Footer** - Company info and links
- **Product Cards** - Showcase products with images, ratings, prices

### Pages
- **Home** - Hero section, featured products, categories
- **Products** - Grid with filters, sorting, pagination
- **ProductDetail** - Full product info, images, reviews
- **Cart** - Item management, order summary
- **Checkout** - 3-step process (Shipping → Billing → Payment)
- **Dashboard** - User profile, orders, wishlist, settings

### User Roles
- **Customer** - Browse, buy, review products
- **Vendor** - Manage products and orders
- **Admin** - Manage users, orders, analytics

## 📱 Responsive Design

All pages are fully responsive:
- **Mobile** - Single column, optimized touch
- **Tablet** - Two columns, flexible layouts
- **Desktop** - Multi-column, full features

## 🔐 Authentication

- Token-based authentication
- Protected routes with role-based access
- Auto-redirect to login for protected pages
- Token stored in localStorage
- Automatic logout on token expiration

## 🛒 Shopping Features

- Browse thousands of products
- Advanced filtering and search
- Shopping cart management
- Wishlist functionality
- Secure checkout process
- Order tracking
- Product reviews and ratings
- Multiple payment methods

## 🎯 Key Pages

| Page | Route | Auth | Role |
|------|-------|------|------|
| Home | `/` | No | All |
| Products | `/products` | No | All |
| Product Detail | `/products/:id` | No | All |
| Cart | `/cart` | Yes | All |
| Checkout | `/checkout` | Yes | All |
| Login | `/login` | No | All |
| Register | `/register` | No | All |
| Dashboard | `/dashboard` | Yes | Customer |
| Orders | `/orders/:id` | Yes | Customer |
| Vendor Dashboard | `/vendor` | Yes | Vendor |
| Admin Dashboard | `/admin` | Yes | Admin |

## 🚀 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 📚 Dependencies

- **react** - UI framework
- **react-dom** - React DOM utilities
- **react-router-dom** - Routing
- **tailwindcss** - CSS framework
- **@tailwindcss/vite** - Tailwind Vite plugin
- **lucide-react** - Icons

## 🎨 Tailwind CSS

Comprehensive use of Tailwind utilities:
- Responsive grids and flexbox
- Color system with utilities
- Spacing scale
- Shadows and borders
- Hover and transition states
- Dark mode support ready

## 🐛 Troubleshooting

### Build Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### API Connection
- Ensure backend runs on `http://localhost:8000`
- Check `.env` configuration
- Review browser console for errors

### Styling Issues
```bash
npm run build -- --force
```

## 📄 License

Part of Furaha Shopping Platform

## 👥 Contact

For support or questions, contact the development team.

---

**Built with ❤️ using React, Tailwind CSS, and Vite**
