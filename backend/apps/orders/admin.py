from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    """Admin interface for Order"""
    list_display = ('order_number', 'customer', 'total_amount', 'status', 'payment_status', 'created_at')
    list_filter = ('status', 'payment_status', 'created_at')
    search_fields = ('order_number', 'customer__username', 'customer__email')
    readonly_fields = ('order_id', 'order_number', 'created_at', 'updated_at', 'delivered_at')
    inlines = [OrderItemInline]
    
    fieldsets = (
        ('Order Information', {
            'fields': ('order_id', 'order_number', 'customer')
        }),
        ('Shipping Address', {
            'fields': ('shipping_address', 'shipping_city', 'shipping_country',
                      'shipping_postal_code', 'shipping_phone')
        }),
        ('Billing Address', {
            'fields': ('billing_address', 'billing_city', 'billing_country',
                      'billing_postal_code'),
            'classes': ('collapse',)
        }),
        ('Order Summary', {
            'fields': ('subtotal', 'shipping_cost', 'tax_amount', 'discount_amount', 'total_amount')
        }),
        ('Status', {
            'fields': ('status', 'payment_status')
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at', 'estimated_delivery', 'delivered_at'),
            'classes': ('collapse',)
        }),
        ('Notes', {
            'fields': ('customer_notes', 'admin_notes'),
            'classes': ('collapse',)
        }),
    )


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    """Admin interface for OrderItem"""
    list_display = ('order', 'product', 'vendor', 'quantity', 'price_at_purchase', 'total_price')
    list_filter = ('order', 'vendor')
    search_fields = ('order__order_number', 'product__name')
    readonly_fields = ('order_item_id', 'total_price')
