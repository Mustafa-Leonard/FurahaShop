# Furaha Shopping - Quick Start Guide

## System Check

```
✓ Django 4.2 configured
✓ 8 apps created (accounts, products, vendors, cart, orders, reviews, payments, dashboard)
✓ Database migrated (28 migrations)
✓ All 17 tests passing
✓ Admin interface configured
✓ REST API ready
✓ Token authentication enabled
✓ CORS enabled
```

## Quick Commands

### Start Development Server
```bash
cd "h:\Furaha Shopping"
python manage.py runserver
```

Server runs at: `http://127.0.0.1:8000/`

### Access Admin Panel
```
URL: http://127.0.0.1:8000/admin/
Username: admin
Password: admin123456
```

### Run Tests
```bash
python manage.py test
```

### Run Specific Test
```bash
python manage.py test accounts.tests.CustomUserTestCase.test_user_registration
```

### Create Database Backups
```bash
python manage.py dumpdata > backup.json
```

### Restore Database
```bash
python manage.py loaddata backup.json
```

## API Quick Reference

### Register & Login

**Register:**
```bash
curl -X POST http://127.0.0.1:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass123",
    "password_confirm": "testpass123",
    "first_name": "Test",
    "last_name": "User",
    "user_type": "customer"
  }'
```

**Login:**
```bash
curl -X POST http://127.0.0.1:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "testpass123"
  }'
```

### Browse Products
```bash
# List all products
curl http://127.0.0.1:8000/api/products/

# Search products
curl http://127.0.0.1:8000/api/products/?search=laptop

# Get featured products
curl http://127.0.0.1:8000/api/products/featured/

# Get bestsellers
curl http://127.0.0.1:8000/api/products/bestsellers/
```

### Shopping Cart (Requires Token)
```bash
TOKEN="your-token-here"

# Get cart
curl -H "Authorization: Token $TOKEN" \
  http://127.0.0.1:8000/api/cart/get_cart/

# Add item to cart
curl -X POST http://127.0.0.1:8000/api/cart/add_item/ \
  -H "Authorization: Token $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "quantity": 2
  }'
```

### Create Order (Requires Token)
```bash
TOKEN="your-token-here"

curl -X POST http://127.0.0.1:8000/api/orders/ \
  -H "Authorization: Token $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shipping_address": "123 Main St",
    "shipping_city": "Nairobi",
    "shipping_country": "Kenya",
    "shipping_postal_code": "00100",
    "shipping_phone": "0712345678"
  }'
```

## Frontend Integration

### Simple HTML Example

```html
<!DOCTYPE html>
<html>
<head>
    <title>Furaha Shopping</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css">
</head>
<body>
    <nav class="navbar navbar-dark bg-dark">
        <div class="container-fluid">
            <span class="navbar-brand mb-0 h1">Furaha Shopping</span>
            <button id="loginBtn" class="btn btn-outline-light">Login</button>
        </div>
    </nav>

    <div class="container mt-5">
        <div id="products" class="row"></div>
    </div>

    <script>
        const API_URL = 'http://127.0.0.1:8000/api';

        // Fetch and display products
        async function loadProducts() {
            const response = await fetch(`${API_URL}/products/`);
            const data = await response.json();
            
            const productsDiv = document.getElementById('products');
            data.results.forEach(product => {
                productsDiv.innerHTML += `
                    <div class="col-md-4 mb-4">
                        <div class="card">
                            <img src="${product.main_image}" class="card-img-top" alt="${product.name}">
                            <div class="card-body">
                                <h5 class="card-title">${product.name}</h5>
                                <p class="card-text">$${product.price}</p>
                                <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        async function addToCart(productId) {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Please login first');
                return;
            }

            const response = await fetch(`${API_URL}/cart/add_item/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    product_id: productId,
                    quantity: 1
                })
            });

            if (response.ok) {
                alert('Item added to cart!');
            }
        }

        loadProducts();
    </script>
</body>
</html>
```

## Database Structure

### Key Models

**Users**
- username, email, password
- first_name, last_name
- phone_number, user_type
- profile_picture, bio
- address, city, country, postal_code

**Products**
- name, description, price
- discount_price, quantity_in_stock
- vendor, category
- sku, main_image
- rating, total_sold
- status (available, out_of_stock, discontinued)

**Orders**
- order_number, customer
- shipping_address, billing_address
- subtotal, shipping_cost, tax_amount, discount_amount, total_amount
- status, payment_status
- created_at, estimated_delivery, delivered_at

**Reviews**
- product, customer
- rating, title, content
- helpful_count, unhelpful_count
- is_verified_purchase, is_approved

## Project Statistics

- **8 Django Apps**: accounts, products, vendors, cart, orders, reviews, payments, dashboard
- **19 Models**: CustomUser, Category, Product, ProductImage, ProductAttribute, Vendor, Cart, CartItem, Order, OrderItem, Review, ReviewImage, ReviewReply, Payment, PaymentMethod, PaymentGatewayConfig, DashboardMetric, SalesReport, ActivityLog
- **40+ API Endpoints**: User management, products, cart, orders, reviews, vendors, payments, dashboard
- **17 Test Cases**: All passing
- **8 Admin Interfaces**: Fully configured
- **Django Version**: 4.2 (LTS)
- **Python Version**: 3.10+

## Troubleshooting

### Issue: "No such table" error
**Solution**: Run migrations
```bash
python manage.py migrate
```

### Issue: Admin login fails
**Solution**: Create new superuser
```bash
python manage.py createsuperuser
```

### Issue: Port 8000 already in use
**Solution**: Use different port
```bash
python manage.py runserver 8001
```

### Issue: CORS errors in frontend
**Solution**: Check CORS_ALLOWED_ORIGINS in settings.py and add your frontend URL

### Issue: Tests fail
**Solution**: Delete test database and rerun
```bash
del db.sqlite3
python manage.py test
```

## Next Steps

1. **Customize Admin Interface**: Add your branding and colors
2. **Configure Payment Gateway**: Set up M-Pesa or bank transfer
3. **Create Frontend**: Build your shopping interface
4. **Deploy**: Set up production server
5. **Monitor**: Set up logging and error tracking
6. **Optimize**: Add caching, CDN, and performance improvements

## Resources

- Django Docs: https://docs.djangoproject.com/
- DRF Docs: https://www.django-rest-framework.org/
- SQLite Docs: https://www.sqlite.org/docs.html
- Bootstrap Docs: https://getbootstrap.com/docs/

## Support

For technical issues:
1. Check API_DOCUMENTATION.md
2. Review test cases for usage examples
3. Check Django admin for data verification
4. Review logs in terminal output

## Current Status

✅ Backend API: Fully operational
✅ Database: Configured and migrated  
✅ Authentication: Token-based
✅ Admin Interface: Ready
✅ Tests: All passing (17/17)
✅ Documentation: Complete

🚀 **Ready for Development!**
