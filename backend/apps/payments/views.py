from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Payment, PaymentMethod, PaymentGatewayConfig
from .serializers import PaymentSerializer, PaymentMethodSerializer, InitiatePaymentSerializer
from apps.orders.models import Order


class PaymentMethodViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for PaymentMethod"""
    queryset = PaymentMethod.objects.filter(is_active=True)
    serializer_class = PaymentMethodSerializer
    permission_classes = [permissions.AllowAny]


class PaymentViewSet(viewsets.ModelViewSet):
    """ViewSet for Payment"""
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    ordering_fields = ['-created_at']
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return Payment.objects.all()
        return Payment.objects.filter(order__customer=self.request.user)
    
    @action(detail=False, methods=['post'])
    def initiate_payment(self, request):
        """Initiate a payment for an order"""
        serializer = InitiatePaymentSerializer(data=request.data)
        if serializer.is_valid():
            try:
                order = Order.objects.get(
                    id=serializer.validated_data['order_id'],
                    customer=request.user
                )
                
                if order.payment_status == 'paid':
                    return Response(
                        {'error': 'Order already paid'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                payment_method = PaymentMethod.objects.get(
                    id=serializer.validated_data['payment_method_id']
                )
                
                # Create payment record
                payment = Payment.objects.create(
                    order=order,
                    payment_method=payment_method,
                    amount=order.total_amount,
                    transaction_id=f"TRX-{uuid.uuid4().hex[:12].upper()}",
                    status='pending'
                )
                
                # Here you would integrate with actual payment gateway
                # For now, we'll just return the payment details
                
                response_serializer = PaymentSerializer(payment)
                return Response(response_serializer.data, status=status.HTTP_201_CREATED)
                
            except Order.DoesNotExist:
                return Response(
                    {'error': 'Order not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            except PaymentMethod.DoesNotExist:
                return Response(
                    {'error': 'Payment method not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def confirm_payment(self, request, pk=None):
        """Confirm a payment"""
        payment = self.get_object()
        
        if payment.order.customer != request.user and not request.user.is_staff:
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        payment.status = 'completed'
        payment.completed_at = timezone.now()
        payment.save()
        
        # Update order status
        order = payment.order
        order.payment_status = 'paid'
        order.status = 'processing'
        order.save()
        
        serializer = PaymentSerializer(payment)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def refund_payment(self, request, pk=None):
        """Refund a payment"""
        payment = self.get_object()
        
        if not request.user.is_staff:
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if payment.status == 'refunded':
            return Response(
                {'error': 'Payment already refunded'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payment.status = 'refunded'
        payment.save()
        
        # Update order status
        order = payment.order
        order.payment_status = 'refunded'
        order.status = 'cancelled'
        order.save()
        
        serializer = PaymentSerializer(payment)
        return Response(serializer.data)


import uuid
