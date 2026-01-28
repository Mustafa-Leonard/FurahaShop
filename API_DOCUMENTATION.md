# Furaha Shopping - API Documentation

## Project Overview

Furaha Shopping is a fully-featured e-commerce platform built with Django REST Framework. It includes user management, product catalog, shopping cart, order processing, reviews, vendor management, and payment processing capabilities.

## Technology Stack

### Backend
- **Framework**: Django 4.2
- **API**: Django REST Framework 3.14
- **Database**: SQLite (development) / MySQL (production)
- **Authentication**: Token-based authentication
- **File Storage**: Local filesystem (development)

### Frontend
- **HTML5, CSS3, JavaScript**
- **Bootstrap 5** for responsive design
- **Fetch API** for backend communication

## Project Structure

```
Furaha Shopping/
├── backend/                 # Django project settings
│   ├── settings.py         # Project configuration
│   ├── urls.py            # Main URL configuration
│   ├── wsgi.py            # WSGI configuration
│   └── asgi.py            # ASGI configuration
├── accounts/              # User management app
├── products/              # Product catalog app
├── vendors/               # Vendor/seller management app
├── cart/                  # Shopping cart app
├── orders/                # Order processing app
├── reviews/               # Product reviews app
├── payments/              # Payment processing app
├── dashboard/             # Analytics and reporting app
├── frontend/              # Frontend files (HTML, CSS, JS)
├── manage.py             # Django management script
└── requirements.txt      # Python dependencies
```

## Getting Started

### Installation

1. **Clone the repository**
   ```bash
   cd "h:\Furaha Shopping"
   ```

2. **Create virtual environment** (if not already created)
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r backend/requirements.txt
   ```

4. **Run migrations**
   ```bash
   python manage.py migrate
   ```

5. **Create superuser**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start development server**
   ```bash
   python manage.py runserver
   ```

The server will be available at: `http://127.0.0.1:8000/`

## Default Credentials

- **Admin URL**: http://127.0.0.1:8000/admin/
- **Username**: admin
- **Password**: admin123456 (change immediately in production!)

## API Endpoints

### Base URL: `/api/`

### Authentication Endpoints

#### Register User
- **POST** `/api/users/register/`
- **Body**:
  ```json
  {
    "username": "newuser",
    "email": "user@example.com",
    "password": "securepass123",
    "password_confirm": "securepass123",
    "first_name": "John",
    "last_name": "Doe",
    "user_type": "customer"
  }
  ```
- **Response**: User object + authentication token

#### Login
- **POST** `/api/users/login/`
- **Body**:
  ```json
  {
    "username": "testuser",
    "password": "testpass123"
  }
  ```
- **Response**: User object + authentication token

#### Get Current User
- **GET** `/api/users/me/`
- **Headers**: `Authorization: Token {token}`
- **Response**: Current user details

#### Logout
- **POST** `/api/users/logout/`
- **Headers**: `Authorization: Token {token}`
- **Response**: Success message

### Products Endpoints

#### List Products
- **GET** `/api/products/`
- **Query Parameters**:
  - `search`: Search by name, description, or SKU
  - `ordering`: Order by price, rating, total_sold, created_at
  - Example: `/api/products/?search=laptop&ordering=-price`

#### Get Product Detail
- **GET** `/api/products/{slug}/`
- **Response**: Full product details with images and attributes

#### Featured Products
- **GET** `/api/products/featured/`
- **Response**: List of featured products

#### Bestselling Products
- **GET** `/api/products/bestsellers/`
- **Response**: Top 10 selling products

#### Top Rated Products
- **GET** `/api/products/top_rated/`
- **Response**: Top 10 rated products

### Categories Endpoints

#### List Categories
- **GET** `/api/categories/`

#### Get Category Products
- **GET** `/api/categories/{slug}/products/`

### Cart Endpoints (Authentication Required)

#### Get Cart
- **GET** `/api/cart/get_cart/`
- **Headers**: `Authorization: Token {token}`

#### Add Item to Cart
- **POST** `/api/cart/add_item/`
- **Headers**: `Authorization: Token {token}`
- **Body**:
  ```json
  {
    "product_id": 1,
    "quantity": 2
  }
  ```

#### Update Cart Item
- **POST** `/api/cart/update_item/`
- **Headers**: `Authorization: Token {token}`
- **Body**:
  ```json
  {
    "cart_item_id": "uuid-here",
    "quantity": 5
  }
  ```

#### Remove Item from Cart
- **POST** `/api/cart/remove_item/`
- **Headers**: `Authorization: Token {token}`
- **Body**:
  ```json
  {
    "cart_item_id": "uuid-here"
  }
  ```

#### Clear Cart
- **POST** `/api/cart/clear_cart/`
- **Headers**: `Authorization: Token {token}`

### Orders Endpoints (Authentication Required)

#### Create Order
- **POST** `/api/orders/`
- **Headers**: `Authorization: Token {token}`
- **Body**:
  ```json
  {
    "shipping_address": "123 Main St",
    "shipping_city": "Nairobi",
    "shipping_country": "Kenya",
    "shipping_postal_code": "00100",
    "shipping_phone": "0712345678",
    "customer_notes": "Please deliver in the morning"
  }
  ```

#### List My Orders
- **GET** `/api/orders/`
- **Headers**: `Authorization: Token {token}`

#### Get Order Detail
- **GET** `/api/orders/{id}/`
- **Headers**: `Authorization: Token {token}`

#### Cancel Order
- **POST** `/api/orders/{id}/cancel_order/`
- **Headers**: `Authorization: Token {token}`

### Reviews Endpoints

#### List Reviews (Approved Only)
- **GET** `/api/reviews/?product=1`

#### Create Review (Authentication Required)
- **POST** `/api/reviews/`
- **Headers**: `Authorization: Token {token}`
- **Body**:
  ```json
  {
    "product_id": 1,
    "rating": 5,
    "title": "Excellent product!",
    "content": "Very satisfied with this purchase..."
  }
  ```

#### Mark Review as Helpful
- **POST** `/api/reviews/{id}/mark_helpful/`

#### Mark Review as Unhelpful
- **POST** `/api/reviews/{id}/mark_unhelpful/`

### Vendors Endpoints

#### List Vendors
- **GET** `/api/vendors/`

#### Get Vendor Detail
- **GET** `/api/vendors/{id}/`

#### Get My Vendor Profile
- **GET** `/api/vendors/my_vendor/`
- **Headers**: `Authorization: Token {token}` (for vendor users)

#### Vendor Products
- **GET** `/api/vendors/{id}/products/`

#### Vendor Statistics
- **GET** `/api/vendors/{id}/statistics/`

### Payments Endpoints

#### List Payment Methods
- **GET** `/api/payment-methods/`

#### Initiate Payment (Authentication Required)
- **POST** `/api/payments/initiate_payment/`
- **Headers**: `Authorization: Token {token}`
- **Body**:
  ```json
  {
    "order_id": 1,
    "payment_method_id": 1
  }
  ```

#### Confirm Payment (Authentication Required)
- **POST** `/api/payments/{id}/confirm_payment/`
- **Headers**: `Authorization: Token {token}`

### Dashboard Endpoints

#### Vendor Dashboard (Authentication Required)
- **GET** `/api/dashboard/vendor_dashboard/`
- **Headers**: `Authorization: Token {token}` (vendor only)
- **Response**: Vendor metrics and statistics

#### Admin Dashboard (Authentication Required)
- **GET** `/api/dashboard/admin_dashboard/`
- **Headers**: `Authorization: Token {token}` (admin only)
- **Response**: Platform metrics

#### Activity Logs (Authentication Required)
- **GET** `/api/activity-logs/`
- **Headers**: `Authorization: Token {token}`

## Response Format

All successful responses follow this format:

```json
{
  "id": 1,
  "name": "Product Name",
  "price": "100.00",
  ...
}
```

Paginated responses:

```json
{
  "count": 100,
  "next": "http://api.example.com/api/products/?page=2",
  "previous": null,
  "results": [...]
}
```

Error responses:

```json
{
  "error": "Error message here"
}
```

## Error Codes

- `200`: OK - Request successful
- `201`: Created - Resource successfully created
- `400`: Bad Request - Invalid input
- `401`: Unauthorized - Authentication required
- `403`: Forbidden - Permission denied
- `404`: Not Found - Resource not found
- `500`: Server Error

## Testing

Run the comprehensive test suite:

```bash
python manage.py test
```

Run tests for a specific app:

```bash
python manage.py test accounts
python manage.py test products
python manage.py test orders
```

Run a specific test case:

```bash
python manage.py test accounts.tests.CustomUserTestCase.test_user_registration
```

## Database Models

### Accounts
- **CustomUser**: Extended user model with profile information

### Products
- **Category**: Product categories
- **Product**: Individual products
- **ProductImage**: Multiple images per product
- **ProductAttribute**: Product attributes (size, color, etc.)

### Vendors
- **Vendor**: Seller profile and information

### Cart
- **Cart**: User shopping carts
- **CartItem**: Individual items in cart

### Orders
- **Order**: Customer orders
- **OrderItem**: Individual items in an order

### Reviews
- **Review**: Product reviews and ratings
- **ReviewImage**: Images attached to reviews
- **ReviewReply**: Seller replies to reviews

### Payments
- **Payment**: Payment transactions
- **PaymentMethod**: Available payment methods
- **PaymentGatewayConfig**: Payment gateway credentials

### Dashboard
- **DashboardMetric**: Analytics metrics
- **SalesReport**: Vendor sales reports
- **ActivityLog**: User activity logs

## Admin Interface

Access the Django admin at `/admin/` to:

- Manage users and vendors
- Add and edit products
- View and manage orders
- Moderate reviews
- Configure payment methods
- View activity logs

## Features Implemented

### ✅ User Management
- User registration and authentication
- Profile management
- User types (customer, vendor, admin)
- Email and phone validation

### ✅ Product Catalog
- Product listings with search and filtering
- Product images and attributes
- Vendor information on products
- Product ratings and reviews
- Inventory management

### ✅ Shopping Cart
- Add/remove items
- Update quantities
- Cart persistence
- Cart totals calculation

### ✅ Orders
- Create orders from cart
- Order tracking
- Order cancellation
- Order status updates
- Shipment information

### ✅ Reviews System
- Star ratings
- Review moderation
- Review images
- Seller replies
- Helpful votes

### ✅ Vendor Management
- Vendor profiles
- Vendor statistics
- Product management
- Sales reports

### ✅ Payment Processing
- Multiple payment methods
- Payment status tracking
- Order payment integration
- Refund handling

### ✅ Analytics Dashboard
- Vendor metrics
- Sales reports
- Activity logging
- Admin dashboard

## CORS Configuration

The API is configured to accept requests from:
- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://localhost:8000`
- `http://127.0.0.1:8000`

To add more origins, edit `CORS_ALLOWED_ORIGINS` in `backend/settings.py`.

## Security Considerations

1. **Secrets Management**: Never commit SECRET_KEY to version control
2. **HTTPS**: Always use HTTPS in production
3. **CORS**: Configure CORS origins carefully
4. **Authentication**: Use secure passwords and tokens
5. **File Uploads**: Validate and sanitize uploaded files
6. **Rate Limiting**: Implement rate limiting for API endpoints
7. **Database**: Use strong database credentials

## Performance Optimization

1. **Database Indexes**: Already configured on frequently queried fields
2. **Pagination**: Enabled (10 items per page by default)
3. **Caching**: Can be added using Redis
4. **Query Optimization**: Use select_related and prefetch_related

## Deployment

For production deployment:

1. Set `DEBUG = False` in settings.py
2. Update `ALLOWED_HOSTS`
3. Use a production database (MySQL/PostgreSQL)
4. Configure static files storage
5. Set up HTTPS
6. Use a production-grade web server (Gunicorn, uWSGI)
7. Set secure cookies and CSRF settings

## Support and Troubleshooting

### Common Issues

**1. Port already in use**
```bash
python manage.py runserver 0.0.0.0:8001
```

**2. Database locked**
Delete `db.sqlite3` and migrations folder, then run migrations again

**3. Token issues**
Ensure `rest_framework.authtoken` is in `INSTALLED_APPS`

**4. CORS errors**
Check `CORS_ALLOWED_ORIGINS` configuration

## Future Enhancements

- [ ] Email notifications
- [ ] SMS notifications
- [ ] Advanced search with Elasticsearch
- [ ] Product recommendations
- [ ] Wishlist feature
- [ ] Customer support tickets
- [ ] Refund management
- [ ] Multi-currency support
- [ ] Admin bulk operations
- [ ] API rate limiting

## License

This project is licensed under the MIT License.

## Contact

For questions or support, contact: support@furahashop.com
