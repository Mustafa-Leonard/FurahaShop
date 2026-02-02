from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Review, ReviewImage, ReviewReply
from .serializers import ReviewSerializer, ReviewReplySerializer, CreateReviewSerializer
from apps.products.models import Product
from apps.orders.models import OrderItem


class ReviewViewSet(viewsets.ModelViewSet):
    """ViewSet for Review"""
    queryset = Review.objects.filter(is_approved=True)
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    search_fields = ['title', 'content']
    ordering_fields = ['-helpful_count', '-created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return CreateReviewSerializer
        return ReviewSerializer
    
    def get_queryset(self):
        queryset = Review.objects.filter(is_approved=True)
        if self.request.user.is_staff:
            queryset = Review.objects.all()
        return queryset
    
    def create(self, request, *args, **kwargs):
        """Create a new review"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            try:
                product = Product.objects.get(id=serializer.validated_data['product_id'])
                
                # Check if user has already reviewed this product
                if Review.objects.filter(product=product, customer=request.user).exists():
                    return Response(
                        {'error': 'You have already reviewed this product'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                review = Review.objects.create(
                    product=product,
                    customer=request.user,
                    rating=serializer.validated_data['rating'],
                    title=serializer.validated_data['title'],
                    content=serializer.validated_data['content'],
                    is_verified_purchase=OrderItem.objects.filter(
                        order__customer=request.user,
                        product=product,
                        order__status='delivered'
                    ).exists()
                )
                
                response_serializer = ReviewSerializer(review)
                return Response(response_serializer.data, status=status.HTTP_201_CREATED)
                
            except Product.DoesNotExist:
                return Response(
                    {'error': 'Product not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def mark_helpful(self, request, pk=None):
        """Mark review as helpful"""
        review = self.get_object()
        review.helpful_count += 1
        review.save()
        
        serializer = ReviewSerializer(review)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_unhelpful(self, request, pk=None):
        """Mark review as unhelpful"""
        review = self.get_object()
        review.unhelpful_count += 1
        review.save()
        
        serializer = ReviewSerializer(review)
        return Response(serializer.data)


class ReviewReplyViewSet(viewsets.ModelViewSet):
    """ViewSet for ReviewReply"""
    queryset = ReviewReply.objects.all()
    serializer_class = ReviewReplySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return ReviewReply.objects.all()
        return ReviewReply.objects.filter(vendor__user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        """Create a reply to a review"""
        try:
            vendor = request.user.vendor_profile
        except:
            return Response(
                {'error': 'You do not have a vendor profile'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        review_id = request.data.get('review_id')
        content = request.data.get('content')
        
        if not review_id or not content:
            return Response(
                {'error': 'review_id and content required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            review = Review.objects.get(id=review_id, product__vendor=vendor)
            
            reply = ReviewReply.objects.create(
                review=review,
                vendor=vendor,
                content=content
            )
            
            serializer = ReviewReplySerializer(reply)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Review.DoesNotExist:
            return Response(
                {'error': 'Review not found'},
                status=status.HTTP_404_NOT_FOUND
            )
