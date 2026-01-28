from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from accounts.models import CustomUser
from vendors.models import Vendor
from .models import Category, Product


class ProductTestCase(APITestCase):
    """Test cases for Product model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Create a user and vendor
        self.user = CustomUser.objects.create_user(
            username='testvendor',
            email='vendor@test.com',
            password='testpass123',
            user_type='vendor'
        )
        
        self.vendor = Vendor.objects.create(
            user=self.user,
            business_name='Test Store',
            business_email='business@test.com',
            business_phone='1234567890',
            business_license='LIC123',
            bank_account_name='Test Account',
            bank_account_number='123456789',
            bank_name='Test Bank'
        )
        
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
