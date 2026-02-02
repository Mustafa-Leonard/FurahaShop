from rest_framework import viewsets, status, permissions, mixins
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer, AddToCartSerializer
from apps.products.models import Product

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer


def send_cart_update(user_id, cart_data):
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"cart_{user_id}",
        {
            "type": "cart_update",
            "message": cart_data,
        },
    )

class CartViewSet(mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """ViewSet for Cart operations"""
    permission_classes = [permissions.IsAuthenticated]
    queryset = CartItem.objects.all()
    lookup_field = 'cart_item_id'
    
    @action(detail=False, methods=['get'])
    def get_cart(self, request):
        """Get user's cart"""
        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def add_item(self, request):
        """Add item to cart"""
        serializer = AddToCartSerializer(data=request.data)
        if serializer.is_valid():
            try:
                # Look up by product_id (UUID) or id
                product_id = serializer.validated_data['product_id']
                try:
                    # Try UUID first
                    import uuid
                    product = Product.objects.get(product_id=uuid.UUID(product_id))
                except (ValueError, Product.DoesNotExist):
                    # Try by id if UUID fails
                    product = Product.objects.get(id=product_id)
                
                cart, created = Cart.objects.get_or_create(user=request.user)
                
                cart_item, created = CartItem.objects.get_or_create(
                    cart=cart,
                    product=product,
                    defaults={'price_at_addition': product.discount_price or product.price}
                )
                
                if not created:
                    cart_item.quantity += serializer.validated_data['quantity']
                else:
                    cart_item.quantity = serializer.validated_data['quantity']
                
                cart_item.save()
                
                response_serializer = CartSerializer(cart)
                send_cart_update(request.user.id, response_serializer.data) # Send update
                return Response(response_serializer.data, status=status.HTTP_201_CREATED)
            except Product.DoesNotExist:
                return Response(
                    {'error': 'Product not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def update_item(self, request):
        """Update cart item quantity"""
        cart_item_id = request.data.get('cart_item_id')
        quantity = request.data.get('quantity')
        
        if not cart_item_id or quantity is None:
            return Response(
                {'error': 'cart_item_id and quantity required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            cart_item = CartItem.objects.get(cart_item_id=cart_item_id, cart__user=request.user)
            if quantity <= 0:
                cart_item.delete()
            else:
                cart_item.quantity = quantity
                cart_item.save()
            
            cart = cart_item.cart if quantity > 0 else Cart.objects.get(user=request.user)
            serializer = CartSerializer(cart)
            send_cart_update(request.user.id, serializer.data) # Send update
            return Response(serializer.data)
        except CartItem.DoesNotExist:
            return Response(
                {'error': 'Cart item not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        """Remove item from cart"""
        cart_item_id = request.data.get('cart_item_id')
        
        if not cart_item_id:
            return Response(
                {'error': 'cart_item_id required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            cart_item = CartItem.objects.get(cart_item_id=cart_item_id, cart__user=request.user)
            cart = cart_item.cart
            cart_item.delete()
            
            serializer = CartSerializer(cart)
            send_cart_update(request.user.id, serializer.data) # Send update
            return Response(serializer.data)
        except CartItem.DoesNotExist:
            return Response(
                {'error': 'Cart item not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['post'])
    def clear_cart(self, request):
        """Clear all items from cart"""
        try:
            cart = Cart.objects.get(user=request.user)
            cart.items.all().delete()
            serializer = CartSerializer(cart)
            send_cart_update(request.user.id, serializer.data) # Send update
            return Response(serializer.data)
        except Cart.DoesNotExist:
            return Response(
                {'error': 'Cart not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    # Renamed retrieve_item to retrieve and removed @action decorator
    def retrieve(self, request, *args, **kwargs):
        """Retrieve a single item from cart by cart_item_id"""
        cart_item_id = self.kwargs.get(self.lookup_field) # Get from kwargs
        try:
            cart_item = CartItem.objects.get(cart_item_id=cart_item_id, cart__user=request.user)
            serializer = CartItemSerializer(cart_item)
            return Response(serializer.data)
        except CartItem.DoesNotExist:
            return Response(
                {'error': 'Cart item not found'},
                status=status.HTTP_404_NOT_FOUND
            )

