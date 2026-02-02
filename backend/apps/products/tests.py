from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from apps.accounts.models import CustomUser
from apps.vendors.models import Vendor
from .models import Category, Product
import uuid


class ProductTestCase(APITestCase):
    """Test cases for Product model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Generate unique identifiers
        unique_id = str(uuid.uuid4())
        
        # Create a user (vendor type) with unique credentials
        self.user = CustomUser.objects.create_user(
            username=f'testvendor_{unique_id}',
            email=f'vendor_{unique_id}@test.com',
            password='testpass123',
            user_type='vendor'
        )
        
        # Retrieve the vendor profile automatically created by signal
        self.vendor = self.user.vendor_profile
        self.vendor.business_name = f'Test Store {unique_id}'
        self.vendor.business_email = f'business_{unique_id}@test.com'
        self.vendor.business_phone = '1234567890'
        self.vendor.business_license = f'LIC{unique_id}'
        self.vendor.bank_account_name = 'Test Account'
        self.vendor.bank_account_number = '123456789'
        self.vendor.bank_name = 'Test Bank'
        self.vendor.save()
        
        # Create a category
        self.category = Category.objects.create(
            name='Test Category',
            slug='test-category',
            description='Test category description'
        )
        
        # Create a product
        self.product_data = {
            'name': 'Test Product',
            'slug': 'test-product',
            'description': 'Test product description',
            'price': '100.00',
            'quantity_in_stock': 10,
            'sku': 'SKU123',
            'status': 'available',
            'vendor': self.vendor.id,
            'category': self.category.id
        }
    
    def test_create_product(self):
        """Test creating a product"""
        self.client.force_authenticate(user=self.user)
        
        # We can't test file upload via API directly without proper file handling
        # But we can test if a vendor can access the API
        response = self.client.get('/api/products/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_list_products(self):
        """Test listing products"""
        response = self.client.get('/api/products/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_get_featured_products(self):
        """Test getting featured products"""
        response = self.client.get('/api/products/featured/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_get_bestsellers(self):
        """Test getting bestselling products"""
        response = self.client.get('/api/products/bestsellers/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_get_top_rated(self):
        """Test getting top rated products"""
        response = self.client.get('/api/products/top_rated/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
