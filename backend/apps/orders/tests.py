from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from apps.accounts.models import CustomUser
from apps.vendors.models import Vendor
from apps.products.models import Category, Product
from apps.cart.models import Cart, CartItem
from .models import Order, OrderItem
import uuid


class OrderTestCase(APITestCase):
    """Test cases for Order model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Create customer user with unique username and email
        customer_unique_id = str(uuid.uuid4())
        self.customer = CustomUser.objects.create_user(
            username=f'customer_{customer_unique_id}',
            email=f'customer_{customer_unique_id}@test.com',
            password='testpass123',
            user_type='customer'
        )
        
        # Create vendor user with unique username and email for each test setup
        vendor_unique_id = str(uuid.uuid4())
        self.vendor_user = CustomUser.objects.create_user(
            username=f'vendor_{vendor_unique_id}',
            email=f'vendor_{vendor_unique_id}@test.com',
            password='testpass123',
            user_type='vendor'
        )
        
        # The vendor profile is automatically created by a signal (create_vendor_profile)
        self.vendor = self.vendor_user.vendor_profile
        # The signal sets a default business name, license, etc.
        # We can update them if specific values are needed for tests
        self.vendor.business_name = f'Test Store {vendor_unique_id}'
        self.vendor.business_email = f'business_{vendor_unique_id}@test.com'
        self.vendor.business_license = f'LIC{vendor_unique_id}'
        self.vendor.save()
        
        # Create category and product
        self.category = Category.objects.create(
            name='Test Category',
            slug='test-category'
        )
        
        self.product = Product.objects.create(
            name='Test Product',
            slug='test-product',
            description='Test product',
            price='100.00',
            vendor=self.vendor,
            category=self.category,
            sku='SKU123'
        )
        
        # Create customer cart and item
        self.cart = Cart.objects.create(user=self.customer)
        self.cart_item = CartItem.objects.create(
            cart=self.cart,
            product=self.product,
            quantity=2,
            price_at_addition=self.product.price
        )
    
    def test_create_order(self):
        """Test creating an order from cart"""
        self.client.force_authenticate(user=self.customer)
        
        order_data = {
            'shipping_address': '123 Test St',
            'shipping_city': 'Test City',
            'shipping_country': 'Test Country',
            'shipping_postal_code': '12345',
            'shipping_phone': '0123456789'
        }
        
        response = self.client.post('/api/orders/', order_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('order_number', response.data)
    
    def test_list_customer_orders(self):
        """Test listing customer orders"""
        # Create an order
        order = Order.objects.create(
            order_number='ORD-001',
            customer=self.customer,
            shipping_address='123 Test St',
            shipping_city='Test City',
            shipping_country='Test Country',
            shipping_postal_code='12345',
            shipping_phone='0123456789',
            billing_address='123 Test St',
            billing_city='Test City',
            billing_country='Test Country',
            billing_postal_code='12345',
            subtotal='200.00',
            total_amount='232.00'
        )
        
        self.client.force_authenticate(user=self.customer)
        response = self.client.get('/api/orders/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
    
    def test_cancel_order(self):
        """Test cancelling an order"""
        # Create an order
        order = Order.objects.create(
            order_number='ORD-002',
            customer=self.customer,
            shipping_address='123 Test St',
            shipping_city='Test City',
            shipping_country='Test Country',
            shipping_postal_code='12345',
            shipping_phone='0123456789',
            billing_address='123 Test St',
            billing_city='Test City',
            billing_country='Test Country',
            billing_postal_code='12345',
            subtotal='200.00',
            total_amount='232.00',
            status='pending'
        )
        
        self.client.force_authenticate(user=self.customer)
        response = self.client.post(f'/api/orders/{order.order_id}/cancel_order/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'cancelled')
    
    def test_toggle_archive(self):
        """Test toggling the is_archived status of an order"""
        order = Order.objects.create(
            order_number='ORD-003',
            customer=self.customer,
            shipping_address='456 Archive Ave',
            shipping_city='Archive City',
            shipping_country='Archive Country',
            shipping_postal_code='54321',
            shipping_phone='0987654321',
            billing_address='456 Archive Ave',
            billing_city='Archive City',
            billing_country='Archive Country',
            billing_postal_code='54321',
            subtotal='50.00',
            total_amount='58.00',
            status='delivered',
            is_archived=False # Initial state
        )

        self.client.force_authenticate(user=self.customer)
        
        # Archive the order
        response = self.client.post(f'/api/orders/{order.order_id}/toggle_archive/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['is_archived'])

        # Unarchive the order
        response = self.client.post(f'/api/orders/{order.order_id}/toggle_archive/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data['is_archived'])

