from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from accounts.models import CustomUser
from vendors.models import Vendor
from products.models import Category, Product
from .models import Cart, CartItem


class CartTestCase(APITestCase):
    """Test cases for Cart model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Create customer user
        self.customer = CustomUser.objects.create_user(
            username='customer1',
            email='customer@test.com',
            password='testpass123'
        )
        
        # Create vendor
        vendor_user = CustomUser.objects.create_user(
            username='vendor1',
            email='vendor@test.com',
            password='testpass123',
            user_type='vendor'
        )
        
        self.vendor = Vendor.objects.create(
            user=vendor_user,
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
    
    def test_get_cart(self):
        """Test getting user's cart"""
        self.client.force_authenticate(user=self.customer)
        response = self.client.get('/api/cart/get_cart/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('cart_id', response.data)
    
    def test_add_item_to_cart(self):
        """Test adding item to cart"""
        self.client.force_authenticate(user=self.customer)
        
        cart_data = {
            'product_id': self.product.id,
            'quantity': 2
        }
        
        response = self.client.post('/api/cart/add_item/', cart_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['total_items'], 2)
    
    def test_update_cart_item(self):
        """Test updating cart item quantity"""
        self.client.force_authenticate(user=self.customer)
        
        # First add an item
        cart = Cart.objects.create(user=self.customer)
        cart_item = CartItem.objects.create(
            cart=cart,
            product=self.product,
            quantity=1,
            price_at_addition=self.product.price
        )
        
        # Update the item
        update_data = {
            'cart_item_id': str(cart_item.cart_item_id),
            'quantity': 5
        }
        
        response = self.client.post('/api/cart/update_item/', update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_items'], 5)
    
    def test_remove_item_from_cart(self):
        """Test removing item from cart"""
        self.client.force_authenticate(user=self.customer)
        
        # Create cart with item
        cart = Cart.objects.create(user=self.customer)
        cart_item = CartItem.objects.create(
            cart=cart,
            product=self.product,
            quantity=2,
            price_at_addition=self.product.price
        )
        
        # Remove the item
        remove_data = {
            'cart_item_id': str(cart_item.cart_item_id)
        }
        
        response = self.client.post('/api/cart/remove_item/', remove_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_items'], 0)
    
    def test_clear_cart(self):
        """Test clearing entire cart"""
        self.client.force_authenticate(user=self.customer)
        
        # Create cart with items
        cart = Cart.objects.create(user=self.customer)
        CartItem.objects.create(
            cart=cart,
            product=self.product,
            quantity=2,
            price_at_addition=self.product.price
        )
        
        # Clear cart
        response = self.client.post('/api/cart/clear_cart/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_items'], 0)
