from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from apps.accounts.models import CustomUser
from apps.vendors.models import Vendor
from apps.products.models import Category, Product
from .models import Cart, CartItem
import uuid
# import time # No longer needed, using uuid


class CartTestCase(APITestCase):
    """Test cases for Cart model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Create customer user with unique username and email
        customer_unique_id = str(uuid.uuid4())
        self.customer = CustomUser.objects.create_user(
            username=f'customer_{customer_unique_id}',
            email=f'customer_{customer_unique_id}@test.com',
            password='testpass123'
        )
        
        # Create vendor with unique username and email for each test setup
        vendor_unique_id = str(uuid.uuid4())
        vendor_user = CustomUser.objects.create_user(
            username=f'vendor_{vendor_unique_id}',
            email=f'vendor_{vendor_unique_id}@test.com',
            password='testpass123',
            user_type='vendor'
        )
        # The vendor profile is automatically created by a signal (create_vendor_profile)
        self.vendor = vendor_user.vendor_profile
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
    
    def tearDown(self):
        """Clean up test data after each test"""
        self.customer.delete()
        self.vendor.user.delete() # Deletes the vendor_user
        self.vendor.delete()
        self.category.delete()
        self.product.delete()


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
    
    def test_retrieve_cart_item(self):
        """Test retrieving a single cart item"""
        self.client.force_authenticate(user=self.customer)
        
        # Add an item to the cart
        cart = Cart.objects.create(user=self.customer)
        cart_item = CartItem.objects.create(
            cart=cart,
            product=self.product,
            quantity=3,
            price_at_addition=self.product.price
        )
        
        # Retrieve the item
        response = self.client.get(f'/api/cart/{cart_item.cart_item_id}/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['cart_item_id'], str(cart_item.cart_item_id))
        self.assertEqual(response.data['product_details']['name'], self.product.name)
        self.assertEqual(response.data['quantity'], 3)
        
        # Test retrieving a non-existent item
        non_existent_uuid = uuid.uuid4()
        response = self.client.get(f'/api/cart/{non_existent_uuid}/', format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


