from django.db import models
from apps.accounts.models import CustomUser
import uuid

class Vendor(models.Model):
    """Vendor/Seller profile"""
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('suspended', 'Suspended'),
    )
    
    vendor_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='vendor_profile')
    business_name = models.CharField(max_length=255)
    business_description = models.TextField(blank=True)
    business_license = models.CharField(max_length=100, unique=True)
    business_email = models.EmailField()
    business_phone = models.CharField(max_length=15)
    store_logo = models.ImageField(upload_to='vendor_logos/', null=True, blank=True)
    store_banner = models.ImageField(upload_to='vendor_banners/', null=True, blank=True)
    bank_account_name = models.CharField(max_length=255)
    bank_account_number = models.CharField(max_length=50)
    bank_name = models.CharField(max_length=100)
    account_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    rating = models.FloatField(default=0)
    total_products = models.IntegerField(default=0)
    total_sales = models.IntegerField(default=0)
    commission_rate = models.FloatField(default=10)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Vendors'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.business_name
