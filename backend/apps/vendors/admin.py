from django.contrib import admin
from .models import Vendor


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    """Admin interface for Vendor"""
    list_display = ('business_name', 'user', 'is_verified', 'account_status', 'rating', 'created_at')
    list_filter = ('is_verified', 'account_status', 'created_at')
    search_fields = ('business_name', 'user__username', 'business_email')
    readonly_fields = ('vendor_id', 'created_at', 'updated_at', 'rating')
    
    fieldsets = (
        ('Business Information', {
            'fields': ('user', 'vendor_id', 'business_name', 'business_description',
                      'business_license', 'business_email', 'business_phone')
        }),
        ('Store Details', {
            'fields': ('store_logo', 'store_banner')
        }),
        ('Bank Account', {
            'fields': ('bank_account_name', 'bank_account_number', 'bank_name')
        }),
        ('Verification & Status', {
            'fields': ('is_verified', 'account_status', 'commission_rate')
        }),
        ('Statistics', {
            'fields': ('rating', 'total_products', 'total_sales'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
