from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from accounts.models import CustomUser
from vendors.models import Vendor
from products.models import Category, Product
from cart.models import Cart, CartItem
from .models import Order, OrderItem


class OrderTestCase(APITestCase):
    """Test cases for Order model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Create customer user
        self.customer = CustomUser.objects.create_user(
            username='customer1',
            email='customer@test.com',
            password='testpass123',
            user_type='customer'
        )
        
        # Create vendor user
        self.vendor_user = CustomUser.objects.create_user(
            username='vendor1',
            email='vendor@test.com',
            password='testpass123',
            user_type='vendor'
        )
        
        self.vendor = Vendor.objects.create(
            user=self.vendor_user,
            business_name='Test Store',
            business_email='business@test.com',
            business_phone='1234567890',
            business_license='LIC123',
            bank_account_name='Test Account',
            bank_account_number='123456789',
            bank_name='Test Bank'
        )
        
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
        response = self.client.post(f'/api/orders/{order.id}/cancel_order/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'cancelled')
