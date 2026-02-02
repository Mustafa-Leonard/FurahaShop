from django.contrib import admin
from .models import DashboardMetric, SalesReport, ActivityLog


@admin.register(DashboardMetric)
class DashboardMetricAdmin(admin.ModelAdmin):
    """Admin interface for DashboardMetric"""
    list_display = ('metric_type', 'vendor', 'value', 'percentage_change', 'period_start', 'period_end')
    list_filter = ('metric_type', 'vendor', 'created_at')
    search_fields = ('metric_type', 'vendor__business_name')
    readonly_fields = ('metric_id', 'created_at', 'updated_at')


@admin.register(SalesReport)
class SalesReportAdmin(admin.ModelAdmin):
    """Admin interface for SalesReport"""
    list_display = ('vendor', 'report_date', 'total_sales', 'total_orders', 'net_earnings', 'is_finalized')
    list_filter = ('vendor', 'report_date', 'is_finalized')
    search_fields = ('vendor__business_name',)
    readonly_fields = ('report_id', 'created_at')
    
    fieldsets = (
        ('Report Information', {
            'fields': ('report_id', 'vendor', 'report_date')
        }),
        ('Sales Data', {
            'fields': ('total_sales', 'total_orders', 'total_items_sold')
        }),
        ('Financial', {
            'fields': ('commission_paid', 'net_earnings')
        }),
        ('Status', {
            'fields': ('is_finalized',)
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    """Admin interface for ActivityLog"""
    list_display = ('user', 'activity', 'ip_address', 'created_at')
    list_filter = ('activity', 'user', 'created_at')
    search_fields = ('user__username', 'description', 'ip_address')
    readonly_fields = ('log_id', 'created_at')
    
    fieldsets = (
        ('Activity Information', {
            'fields': ('log_id', 'user', 'activity', 'description')
        }),
        ('Request Details', {
            'fields': ('ip_address', 'user_agent'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
