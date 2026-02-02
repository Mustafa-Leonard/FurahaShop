from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, Count, Avg
from datetime import timedelta, datetime
from .models import DashboardMetric, SalesReport, ActivityLog
from .serializers import DashboardMetricSerializer, SalesReportSerializer, ActivityLogSerializer


class DashboardViewSet(viewsets.ViewSet):
    """ViewSet for Dashboard analytics"""
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def vendor_dashboard(self, request):
        """Get vendor dashboard metrics"""
        try:
            vendor = request.user.vendor_profile
        except:
            return Response(
                {'error': 'You do not have a vendor profile'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        from apps.orders.models import OrderItem, Order
        from apps.products.models import Product
        
        # Calculate metrics for last 30 days
        thirty_days_ago = datetime.now() - timedelta(days=30)
        
        total_sales = OrderItem.objects.filter(
            vendor=vendor,
            order__created_at__gte=thirty_days_ago
        ).aggregate(total=Sum('total_price'))['total'] or 0
        
        total_orders = Order.objects.filter(
            items__vendor=vendor,
            created_at__gte=thirty_days_ago
        ).count()
        
        total_products = Product.objects.filter(vendor=vendor).count()
        
        return Response({
            'vendor_id': vendor.vendor_id,
            'business_name': vendor.business_name,
            'total_sales': float(total_sales),
            'total_orders': total_orders,
            'total_products': total_products,
            'rating': vendor.rating,
            'is_verified': vendor.is_verified,
            'account_status': vendor.account_status
        })
    
    @action(detail=False, methods=['get'])
    def admin_dashboard(self, request):
        """Get admin dashboard metrics"""
        if not request.user.is_staff:
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        from apps.orders.models import Order
        from apps.accounts.models import CustomUser
        from apps.products.models import Product
        from apps.vendors.models import Vendor
        
        # Calculate metrics
        total_users = CustomUser.objects.count()
        total_products = Product.objects.count()
        total_vendors = Vendor.objects.count()
        total_orders = Order.objects.count()
        total_revenue = Order.objects.aggregate(total=Sum('total_amount'))['total'] or 0
        
        # Orders by status
        orders_by_status = Order.objects.values('status').annotate(count=Count('status'))
        
        return Response({
            'total_users': total_users,
            'total_products': total_products,
            'total_vendors': total_vendors,
            'total_orders': total_orders,
            'total_revenue': float(total_revenue),
            'orders_by_status': list(orders_by_status)
        })
    
    @action(detail=False, methods=['get'])
    def customer_dashboard(self, request):
        """Get customer dashboard"""
        from apps.orders.models import Order
        
        customer = request.user
        total_orders = Order.objects.filter(customer=customer).count()
        total_spent = Order.objects.filter(
            customer=customer,
            payment_status='paid'
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        recent_orders = Order.objects.filter(customer=customer).order_by('-created_at')[:5]
        
        from apps.orders.serializers import OrderSerializer
        
        return Response({
            'customer_name': customer.get_full_name(),
            'total_orders': total_orders,
            'total_spent': float(total_spent),
            'recent_orders': []
        })


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for ActivityLog"""
    queryset = ActivityLog.objects.all()
    serializer_class = ActivityLogSerializer
    permission_classes = [permissions.IsAuthenticated]
    ordering_fields = ['-created_at']
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return ActivityLog.objects.all()
        return ActivityLog.objects.filter(user=self.request.user)
