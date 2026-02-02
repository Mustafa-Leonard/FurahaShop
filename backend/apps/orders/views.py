from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal
import uuid
from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderDetailSerializer, CreateOrderSerializer
from apps.cart.models import Cart
from apps.products.models import Product

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer


def send_order_update(order_instance, action_type):
    channel_layer = get_channel_layer()
    serializer = OrderDetailSerializer(order_instance)
    order_data = serializer.data

    # Send to specific order group
    async_to_sync(channel_layer.group_send)(
        f"order_{order_instance.order_id}",
        {
            "type": "order_update",
            "message": {"action": action_type, "order": order_data},
        },
    )

    # Send to user's general orders group
    async_to_sync(channel_layer.group_send)(
        f"orders_{order_instance.customer.id}",
        {
            "type": "order_update",
            "message": {"action": action_type, "order": order_data},
        },
    )

    # Send to admin group
    async_to_sync(channel_layer.group_send)(
        "admin_orders",
        {
            "type": "order_update",
            "message": {"action": action_type, "order": order_data},
        },
    )


class OrderViewSet(viewsets.ModelViewSet):
    """ViewSet for Order"""
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ['order_number']
    ordering_fields = ['-created_at']
    lookup_field = 'order_id'
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return OrderDetailSerializer
        elif self.action == 'create':
            return CreateOrderSerializer
        return OrderSerializer
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.all()
        return Order.objects.filter(customer=self.request.user)
    
    def create(self, request, *args, **kwargs):
        """Create a new order from cart"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            try:
                cart = Cart.objects.get(user=request.user)
                if not cart.items.exists():
                    return Response(
                        {'error': 'Cart is empty'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                # Calculate order totals
                subtotal = Decimal('0')  # Can be dynamic based on location
                for cart_item in cart.items.all():
                    subtotal += cart_item.get_total_price()

                shipping_cost = Decimal('0')  # Can be dynamic based on location
                tax_amount = subtotal * Decimal('0.16')  # 16% VAT
                discount_amount = Decimal('0')
                total_amount = subtotal + shipping_cost + tax_amount - discount_amount
                
                # Create order
                order = Order.objects.create(
                    order_number=f"ORD-{uuid.uuid4().hex[:8].upper()}",
                    customer=request.user,
                    shipping_address=serializer.validated_data['shipping_address'],
                    shipping_city=serializer.validated_data['shipping_city'],
                    shipping_country=serializer.validated_data['shipping_country'],
                    shipping_postal_code=serializer.validated_data['shipping_postal_code'],
                    shipping_phone=serializer.validated_data['shipping_phone'],
                    billing_address=serializer.validated_data.get('billing_address', serializer.validated_data['shipping_address']),
                    billing_city=serializer.validated_data.get('billing_city', serializer.validated_data['shipping_city']),
                    billing_country=serializer.validated_data.get('billing_country', serializer.validated_data['shipping_country']),
                    billing_postal_code=serializer.validated_data.get('billing_postal_code', serializer.validated_data['shipping_postal_code']),
                    subtotal=subtotal,
                    shipping_cost=shipping_cost,
                    tax_amount=tax_amount,
                    discount_amount=discount_amount,
                    total_amount=total_amount,
                    customer_notes=serializer.validated_data.get('customer_notes', ''),
                    estimated_delivery=timezone.now() + timedelta(days=7)
                )
                
                # Create order items from cart
                for cart_item in cart.items.all():
                    OrderItem.objects.create(
                        order=order,
                        product=cart_item.product,
                        vendor=cart_item.product.vendor,
                        quantity=cart_item.quantity,
                        price_at_purchase=cart_item.price_at_addition,
                        total_price=cart_item.get_total_price()
                    )
                
                # Clear cart
                cart.items.all().delete()
                
                response_serializer = OrderDetailSerializer(order)
                send_order_update(order, 'created') # Send order update
                return Response(response_serializer.data, status=status.HTTP_201_CREATED)
                
            except Cart.DoesNotExist:
                return Response(
                    {'error': 'Cart not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        if getattr(instance, '_prefetched_objects_cache', None):
            # If 'prefetch_related' has been applied to a queryset, we need to
            # forcibly invalidate the prefetch cache on the instance.
            instance._prefetched_objects_cache = {}
        
        send_order_update(instance, 'updated') # Send order update
        return Response(serializer.data)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    @action(detail=True, methods=['post'])
    def cancel_order(self, request, order_id=None):
        """Cancel an order"""
        order = self.get_object()
        
        if order.customer != request.user and not request.user.is_staff:
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if order.status in ['shipped', 'delivered']:
            return Response(
                {'error': f'Cannot cancel order in {order.status} status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        order.status = 'cancelled'
        order.save()
        
        serializer = OrderDetailSerializer(order)
        send_order_update(order, 'cancelled') # Send order update
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def toggle_archive(self, request, order_id=None):
        """Toggle the is_archived status of an order"""
        order = self.get_object()

        if order.customer != request.user and not request.user.is_staff:
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        order.is_archived = not order.is_archived
        order.save()

        serializer = OrderDetailSerializer(order)
        send_order_update(order, 'archived' if order.is_archived else 'unarchived')
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_orders(self, request):
        """Get current user's orders"""
        orders = self.get_queryset()
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
