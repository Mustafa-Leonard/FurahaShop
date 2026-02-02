from django.test import TestCase, Client
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from .models import CustomUser

User = get_user_model()


class CustomUserTestCase(APITestCase):
    """Test cases for CustomUser model and viewset"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'testpass123',
            'password_confirm': 'testpass123',
            'first_name': 'Test',
            'last_name': 'User',
            'user_type': 'customer'
        }
    
    def test_user_registration(self):
        """Test user registration endpoint"""
        response = self.client.post('/api/users/register/', self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', response.data)
        self.assertEqual(response.data['user']['username'], self.user_data['username'])
    
    def test_user_login(self):
        """Test user login endpoint"""
        # First create a user
        user = CustomUser.objects.create_user(**{
            'username': self.user_data['username'],
            'email': self.user_data['email'],
            'password': self.user_data['password'],
            'first_name': self.user_data['first_name'],
            'last_name': self.user_data['last_name'],
        })
        
        # Then try to login
        login_data = {
            'username': self.user_data['username'],
            'password': self.user_data['password']
        }
        response = self.client.post('/api/users/login/', login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
    
    def test_get_current_user(self):
        """Test getting current user details"""
        user = CustomUser.objects.create_user(**{
            'username': self.user_data['username'],
            'email': self.user_data['email'],
            'password': self.user_data['password'],
        })
        self.client.force_authenticate(user=user)
        
        response = self.client.get('/api/users/me/', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], self.user_data['username'])
    
    def test_invalid_login(self):
        """Test login with invalid credentials"""
        login_data = {
            'username': 'nonexistent',
            'password': 'wrongpassword'
        }
        response = self.client.post('/api/users/login/', login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
