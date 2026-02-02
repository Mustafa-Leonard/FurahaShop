from django.contrib import admin
from .models import Review, ReviewImage, ReviewReply


class ReviewReplyInline(admin.TabularInline):
    """Inline admin for ReviewReply"""
    model = ReviewReply
    extra = 0


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Admin interface for Review"""
    list_display = ('title', 'product', 'customer', 'rating', 'is_approved', 'is_verified_purchase', 'created_at')
    list_filter = ('rating', 'is_approved', 'is_verified_purchase', 'created_at')
    search_fields = ('title', 'content', 'product__name', 'customer__username')
    readonly_fields = ('review_id', 'created_at', 'updated_at')
    inlines = [ ReviewReplyInline]
    
    fieldsets = (
        ('Review Information', {
            'fields': ('review_id', 'product', 'customer', 'order_item')
        }),
        ('Content', {
            'fields': ('rating', 'title', 'content')
        }),
        ('Engagement', {
            'fields': ('helpful_count', 'unhelpful_count'),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('is_verified_purchase', 'is_approved')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ReviewImage)
class ReviewImageAdmin(admin.ModelAdmin):
    """Admin interface for ReviewImage"""
    list_display = ('review', 'image', 'uploaded_at')
    list_filter = ('review', 'uploaded_at')
    search_fields = ('review__title',)


@admin.register(ReviewReply)
class ReviewReplyAdmin(admin.ModelAdmin):
    """Admin interface for ReviewReply"""
    list_display = ('review', 'vendor', 'created_at')
    list_filter = ('vendor', 'created_at')
    search_fields = ('review__title', 'vendor__business_name')
    readonly_fields = ('reply_id', 'created_at', 'updated_at')
