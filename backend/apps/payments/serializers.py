from rest_framework import serializers
from .models import Payment, PaymentMethod, PaymentGatewayConfig


class PaymentMethodSerializer(serializers.ModelSerializer):
    """Serializer for PaymentMethod model"""
    
    class Meta:
        model = PaymentMethod
        fields = ['payment_method_id', 'name', 'payment_type', 'is_active', 'description']
        read_only_fields = ['payment_method_id']


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for Payment model"""
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    payment_method_name = serializers.CharField(source='payment_method.name', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'payment_id', 'order', 'order_number', 'payment_method', 'payment_method_name',
            'amount', 'currency', 'transaction_id', 'transaction_reference',
            'status', 'response_message', 'created_at', 'updated_at', 'completed_at'
        ]
        read_only_fields = [
            'payment_id', 'transaction_id', 'response_message',
            'created_at', 'updated_at', 'completed_at'
        ]


class InitiatePaymentSerializer(serializers.Serializer):
    """Serializer for initiating payment"""
    order_id = serializers.IntegerField()
    payment_method_id = serializers.IntegerField()


class PaymentGatewayConfigSerializer(serializers.ModelSerializer):
    """Serializer for PaymentGatewayConfig model"""
    
    class Meta:
        model = PaymentGatewayConfig
        fields = [
            'gateway_id', 'gateway', 'merchant_code',
            'is_active', 'is_test_mode', 'created_at', 'updated_at'
        ]
        read_only_fields = ['gateway_id', 'created_at', 'updated_at']
        extra_kwargs = {
            'api_key': {'write_only': True},
            'api_secret': {'write_only': True},
        }
