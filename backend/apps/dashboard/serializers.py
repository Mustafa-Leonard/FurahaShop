from rest_framework import serializers
from .models import DashboardMetric, SalesReport, ActivityLog


class DashboardMetricSerializer(serializers.ModelSerializer):
    """Serializer for DashboardMetric model"""
    
    class Meta:
        model = DashboardMetric
        fields = [
            'metric_id', 'metric_type', 'vendor', 'value', 'previous_value',
            'percentage_change', 'period_start', 'period_end', 'created_at', 'updated_at'
        ]
        read_only_fields = ['metric_id', 'created_at', 'updated_at']


class SalesReportSerializer(serializers.ModelSerializer):
    """Serializer for SalesReport model"""
    vendor_name = serializers.CharField(source='vendor.business_name', read_only=True)
    
    class Meta:
        model = SalesReport
        fields = [
            'report_id', 'vendor', 'vendor_name', 'report_date', 'total_sales',
            'total_orders', 'total_items_sold', 'commission_paid', 'net_earnings',
            'is_finalized', 'created_at'
        ]
        read_only_fields = ['report_id', 'created_at']


class ActivityLogSerializer(serializers.ModelSerializer):
    """Serializer for ActivityLog model"""
    username = serializers.CharField(source='user.username', read_only=True)
    user_full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    
    class Meta:
        model = ActivityLog
        fields = [
            'log_id', 'user', 'username', 'user_full_name', 'activity',
            'description', 'ip_address', 'created_at'
        ]
        read_only_fields = [
            'log_id', 'user', 'ip_address', 'created_at'
        ]
