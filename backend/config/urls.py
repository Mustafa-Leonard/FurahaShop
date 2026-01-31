"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponse
from rest_framework import routers
from rest_framework.authtoken.views import obtain_auth_token
from django.views.static import serve
from pathlib import Path

# Import ViewSets from all apps
from apps.accounts.views import CustomUserViewSet, AdminUserViewSet
from apps.vendors.views import VendorViewSet
from apps.products.views import CategoryViewSet, ProductViewSet
from apps.cart.views import CartViewSet
from apps.orders.views import OrderViewSet
from apps.reviews.views import ReviewViewSet, ReviewReplyViewSet
from apps.payments.views import PaymentViewSet, PaymentMethodViewSet
from apps.dashboard.views import DashboardViewSet, ActivityLogViewSet

# Create router and register ViewSets
router = routers.DefaultRouter()
router.register(r'users', CustomUserViewSet, basename='user')
router.register(r'admin/users', AdminUserViewSet, basename='admin-user')
router.register(r'vendors', VendorViewSet, basename='vendor')
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'cart', CartViewSet, basename='cart')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'review-replies', ReviewReplyViewSet, basename='review-reply')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'payment-methods', PaymentMethodViewSet, basename='payment-method')
router.register(r'dashboard', DashboardViewSet, basename='dashboard')
router.register(r'activity-logs', ActivityLogViewSet, basename='activity-log')

urlpatterns = [
    path('', lambda request: HttpResponse("Welcome to Furaha Shopping API. Visit /api/ for API endpoints or /admin/ for admin."), name='home'),
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api-token-auth/', obtain_auth_token, name='api_token_auth'),
    path('api-auth/', include('rest_framework.urls')),
]

# Add favicon.ico serving
if settings.DEBUG:
    urlpatterns += [
        re_path(r'^favicon\.ico$', serve, {'path': 'images/favicon.ico', 'document_root': settings.BASE_DIR / 'static'}),
    ]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
