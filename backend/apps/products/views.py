from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Category, Product, ProductImage, ProductAttribute
from .serializers import (
    CategorySerializer, CategoryDetailSerializer, ProductSerializer, ProductDetailSerializer,
    ProductImageSerializer, ProductAttributeSerializer
)
from apps.vendors.models import Vendor


class CategoryViewSet(viewsets.ModelViewSet):
    """ViewSet for Category with hierarchical support"""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = 'slug'
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'search_aliases']
    ordering_fields = ['name', 'created_at']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CategoryDetailSerializer
        return CategorySerializer
    
    def get_queryset(self):
        queryset = Category.objects.filter(is_active=True)
        
        # Filter by category type if provided
        category_type = self.request.query_params.get('type', None)
        if category_type:
            # Include both the type and its children (e.g., 'kids' returns 'kids', 'boys', 'girls')
            queryset = queryset.filter(
                Q(category_type=category_type) | 
                Q(parent__category_type=category_type)
            )
        
        # Filter by parent category if provided
        parent_id = self.request.query_params.get('parent', None)
        if parent_id:
            queryset = queryset.filter(parent_id=parent_id)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def root_categories(self, request):
        """Get only root categories (no parent)"""
        categories = self.get_queryset().filter(parent__isnull=True)
        serializer = self.get_serializer(categories, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def children(self, request, slug=None):
        """Get direct children of a category"""
        category = self.get_object()
        children = category.children.filter(is_active=True)
        serializer = self.get_serializer(children, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def products(self, request, slug=None):
        """Get products in a category and its subcategories"""
        category = self.get_object()
        
        # Get products in this category and all child categories
        categories = [category] + category.get_all_children()
        products = Product.objects.filter(
            category__in=categories,
            status='available'
        ).distinct()
        
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search_smart(self, request):
        """Smart search with alias support"""
        query = request.query_params.get('q', '').lower()
        if not query:
            return Response([])
        
        # Search in name and aliases
        categories = Category.objects.filter(is_active=True).filter(
            Q(name__icontains=query) |
            Q(description__icontains=query) |
            Q(search_aliases__icontains=query)
        ).distinct()
        
        serializer = self.get_serializer(categories, many=True)
        return Response(serializer.data)


class ProductViewSet(viewsets.ModelViewSet):
    """ViewSet for Product"""
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = 'slug'
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'sku']
    ordering_fields = ['price', 'rating', 'total_sold', 'created_at']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductSerializer
    
    def get_queryset(self):
        queryset = Product.objects.all()
        if self.action != 'list' and self.action != 'retrieve':
            queryset = queryset.filter(vendor__user=self.request.user)
        return queryset
    
    def perform_create(self, serializer):
        """Automatically set vendor to current user's vendor on create"""
        try:
            vendor = Vendor.objects.get(user=self.request.user)
            serializer.save(vendor=vendor)
        except Vendor.DoesNotExist:
            # Return a proper error response
            from rest_framework.exceptions import ValidationError
            raise ValidationError("You must have a vendor profile to create products. Please complete your vendor setup first.")
    
    def perform_update(self, serializer):
        """Automatically set vendor to current user's vendor on update"""
        try:
            vendor = Vendor.objects.get(user=self.request.user)
            serializer.save(vendor=vendor)
        except Vendor.DoesNotExist:
            from rest_framework.exceptions import ValidationError
            raise ValidationError("You must have a vendor profile to update products.")
    
    @action(detail=True, methods=['get'])
    def reviews(self, request, slug=None):
        """Get reviews for a product"""
        product = self.get_object()
        reviews = product.reviews.filter(is_approved=True)
        
        from apps.reviews.serializers import ReviewSerializer
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def images(self, request, slug=None):
        """Get all images for a product"""
        product = self.get_object()
        images = product.images.all()
        serializer = ProductImageSerializer(images, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def attributes(self, request, slug=None):
        """Get all attributes for a product"""
        product = self.get_object()
        attributes = product.attributes.all()
        serializer = ProductAttributeSerializer(attributes, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Get featured products"""
        products = Product.objects.filter(is_featured=True, status='available')
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def bestsellers(self, request):
        """Get bestselling products"""
        products = Product.objects.filter(status='available').order_by('-total_sold')[:10]
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def top_rated(self, request):
        """Get top rated products"""
        products = Product.objects.filter(status='available').order_by('-rating')[:10]
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)
