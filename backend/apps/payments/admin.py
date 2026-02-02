from django.contrib import admin
from .models import Payment, PaymentMethod, PaymentGatewayConfig


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    """Admin interface for PaymentMethod"""
    list_display = ('name', 'payment_type', 'is_active')
    list_filter = ('payment_type', 'is_active')
    search_fields = ('name',)
    readonly_fields = ('payment_method_id',)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Admin interface for Payment"""
    list_display = ('transaction_id', 'order', 'amount', 'payment_method', 'status', 'created_at')
    list_filter = ('status', 'payment_method', 'created_at')
    search_fields = ('transaction_id', 'order__order_number', 'transaction_reference')
    readonly_fields = ('payment_id', 'transaction_id', 'created_at', 'updated_at')
    
    fieldsets = (
        ('Payment Information', {
            'fields': ('payment_id', 'order', 'payment_method', 'amount', 'currency')
        }),
        ('Transaction Details', {
            'fields': ('transaction_id', 'transaction_reference', 'status')
        }),
        ('Messages', {
            'fields': ('response_message', 'error_message'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(PaymentGatewayConfig)
class PaymentGatewayConfigAdmin(admin.ModelAdmin):
    """Admin interface for PaymentGatewayConfig"""
    list_display = ('gateway', 'is_active', 'is_test_mode', 'created_at')
    list_filter = ('gateway', 'is_active', 'is_test_mode')
    readonly_fields = ('gateway_id', 'created_at', 'updated_at')
    
    fieldsets = (
        ('Gateway Configuration', {
            'fields': ('gateway_id', 'gateway', 'merchant_code')
        }),
        ('Credentials', {
            'fields': ('api_key', 'api_secret'),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('is_active', 'is_test_mode')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
