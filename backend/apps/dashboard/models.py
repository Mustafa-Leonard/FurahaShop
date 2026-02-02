from django.db import models
from django.conf import settings
import uuid

class DashboardMetric(models.Model):
    """Dashboard metrics and analytics"""
    METRIC_TYPE_CHOICES = (
        ('total_sales', 'Total Sales'),
        ('total_orders', 'Total Orders'),
        ('total_customers', 'Total Customers'),
        ('total_products', 'Total Products'),
        ('average_rating', 'Average Rating'),
    )
    
    metric_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    metric_type = models.CharField(max_length=50, choices=METRIC_TYPE_CHOICES)
    vendor = models.ForeignKey('vendors.Vendor', on_delete=models.CASCADE, null=True, blank=True, related_name='metrics')
    
    # Metric value
    value = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    previous_value = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    percentage_change = models.FloatField(default=0)
    
    # Time period
    period_start = models.DateTimeField()
    period_end = models.DateTimeField()
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.metric_type} - {self.period_start.date()}"


class SalesReport(models.Model):
    """Sales reports for vendors"""
    report_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    vendor = models.ForeignKey('vendors.Vendor', on_delete=models.CASCADE, related_name='sales_reports')
    
    # Report period
    report_date = models.DateField()
    total_sales = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_orders = models.IntegerField(default=0)
    total_items_sold = models.IntegerField(default=0)
    
    # Financial details
    commission_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    net_earnings = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    is_finalized = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('vendor', 'report_date')
        ordering = ['-report_date']
    
    def __str__(self):
        return f"Sales Report for {self.vendor.business_name} - {self.report_date}"


class ActivityLog(models.Model):
    """Activity logs for admin and vendor dashboards"""
    ACTIVITY_CHOICES = (
        ('login', 'Login'),
        ('logout', 'Logout'),
        ('product_added', 'Product Added'),
        ('product_updated', 'Product Updated'),
        ('product_deleted', 'Product Deleted'),
        ('order_placed', 'Order Placed'),
        ('order_cancelled', 'Order Cancelled'),
        ('review_posted', 'Review Posted'),
        ('user_registered', 'User Registered'),
        ('payment_processed', 'Payment Processed'),
    )
    
    log_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='activity_logs')
    activity = models.CharField(max_length=50, choices=ACTIVITY_CHOICES)
    description = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['activity']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.activity} - {self.created_at}"
