"""
URL configuration for backend project.
"""

from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponse
from rest_framework import routers
from rest_framework.authtoken.views import obtain_auth_token
from django.views.static import serve

# =========================
# API ViewSets imports
# =========================

from apps.accounts.views import CustomUserViewSet, AdminUserViewSet
from apps.vendors.views import VendorViewSet
from apps.products.views import CategoryViewSet, ProductViewSet
from apps.cart.views import CartViewSet
from apps.orders.views import OrderViewSet
from apps.reviews.views import ReviewViewSet, ReviewReplyViewSet
from apps.payments.views import PaymentViewSet, PaymentMethodViewSet
from apps.dashboard.views import DashboardViewSet, ActivityLogViewSet


# =========================
# DRF Router
# =========================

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


# =========================
# URL patterns
# =========================

urlpatterns = [
    path(
        "",
        lambda request: HttpResponse(
            "Welcome to Furaha Shopping API. "
            "Visit /api/ for API endpoints or /admin/ for admin."
        ),
        name="home",
    ),

    path("admin/", admin.site.urls),

    # API
    path("api/", include(router.urls)),
    path("api-token-auth/", obtain_auth_token, name="api_token_auth"),
    path("api-auth/", include("rest_framework.urls")),
]


# =========================
# Static & Media (DEV only)
# =========================

if settings.DEBUG:
    urlpatterns += [
        re_path(
            r"^favicon\.ico$",
            serve,
            {
                "path": "images/favicon.ico",
                "document_root": settings.BASE_DIR / "static",
            },
        ),
    ]

    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )
