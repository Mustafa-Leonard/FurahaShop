from django.contrib import admin
from .models import Cart, CartItem


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    """Admin interface for Cart"""
    list_display = ('user', 'created_at', 'updated_at')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('cart_id', 'created_at', 'updated_at')


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    """Admin interface for CartItem"""
    list_display = ('cart', 'product', 'quantity', 'price_at_addition', 'added_at')
    list_filter = ('cart', 'added_at')
    search_fields = ('cart__user__username', 'product__name')
    readonly_fields = ('cart_item_id', 'added_at')
