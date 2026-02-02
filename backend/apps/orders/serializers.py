from rest_framework import serializers
from .models import Order, OrderItem
from apps.products.serializers import ProductSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer for OrderItem model"""
    product_details = ProductSerializer(source='product', read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ['order_item_id', 'product', 'product_details', 'vendor', 'quantity', 'price_at_purchase', 'total_price']
        read_only_fields = ['order_item_id', 'price_at_purchase', 'total_price']


class OrderSerializer(serializers.ModelSerializer):
    """Serializer for Order model"""
    items = OrderItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'order_id', 'order_number', 'customer', 'shipping_address', 'shipping_city',
            'shipping_country', 'shipping_postal_code', 'shipping_phone',
            'billing_address', 'billing_city', 'billing_country', 'billing_postal_code',
            'subtotal', 'shipping_cost', 'tax_amount', 'discount_amount', 'total_amount',
            'status', 'payment_status', 'items', 'customer_notes', 'admin_notes',
            'created_at', 'updated_at', 'estimated_delivery', 'delivered_at', 'is_archived'
        ]
        read_only_fields = [
            'order_id', 'order_number', 'customer', 'items',
            'created_at', 'updated_at', 'delivered_at'
        ]


class OrderDetailSerializer(OrderSerializer):
    """Detailed serializer for Order"""
    
    class Meta(OrderSerializer.Meta):
        fields = OrderSerializer.Meta.fields


class CreateOrderSerializer(serializers.Serializer):
    """Serializer for creating orders"""
    shipping_address = serializers.CharField()
    shipping_city = serializers.CharField()
    shipping_country = serializers.CharField()
    shipping_postal_code = serializers.CharField()
    shipping_phone = serializers.CharField()
    billing_address = serializers.CharField(required=False)
    billing_city = serializers.CharField(required=False)
    billing_country = serializers.CharField(required=False)
    billing_postal_code = serializers.CharField(required=False)
    customer_notes = serializers.CharField(required=False)
