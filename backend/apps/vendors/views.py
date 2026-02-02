from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from .models import Vendor
from .serializers import VendorSerializer, VendorDetailSerializer


class VendorViewSet(viewsets.ModelViewSet):
    """ViewSet for Vendor"""
    queryset = Vendor.objects.all()
    serializer_class = VendorSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return VendorDetailSerializer
        return VendorSerializer
    
    def get_queryset(self):
        queryset = Vendor.objects.all()
        is_verified = self.request.query_params.get('is_verified')
        if is_verified is not None:
            queryset = queryset.filter(is_verified=is_verified.lower() == 'true')
        return queryset
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_vendor(self, request):
        """Get current user's vendor profile"""
        try:
            vendor = Vendor.objects.get(user=request.user)
            serializer = VendorDetailSerializer(vendor)
            return Response(serializer.data)
        except Vendor.DoesNotExist:
            return Response(
                {'error': 'Vendor profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['get'])
    def products(self, request, pk=None):
        """Get products of a vendor"""
        vendor = self.get_object()
        products = vendor.products.all()
        
        from apps.products.serializers import ProductSerializer
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def statistics(self, request, pk=None):
        """Get vendor statistics"""
        vendor = self.get_object()
        return Response({
            'vendor_id': vendor.vendor_id,
            'business_name': vendor.business_name,
            'total_products': vendor.total_products,
            'total_sales': vendor.total_sales,
            'rating': vendor.rating,
            'total_reviews': vendor.products.aggregate(total_reviews=models.Count('reviews')).get('total_reviews', 0)
        })
