from django.contrib import admin
from .models import Category, Product, ProductImage, ProductAttribute


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Admin interface for Category"""
    list_display = ('name', 'parent', 'category_type', 'is_active', 'created_at', 'has_image', 'has_icon')
    list_filter = ('is_active', 'category_type', 'created_at')
    search_fields = ('name', 'slug', 'search_aliases')
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ('category_id', 'created_at', 'updated_at')
    
    fieldsets = (
        (None, {
            'fields': ('name', 'slug', 'description', 'parent', 'is_active', 'search_aliases')
        }),
        ('Imagery', {
            'fields': ('image', 'icon'),
            'description': 'Upload a main image for the category and an optional icon (e.g., boy/girl for kids categories).'
        }),
        ('Categorization', {
            'fields': ('category_type',),
            'description': 'Helps in broad filtering like Men, Women, Kids etc.'
        }),
        ('Metadata', {
            'fields': ('category_id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_queryset(self, request):
        # Prefetch parent for efficient display in list_display
        return super().get_queryset(request).select_related('parent')

    def has_image(self, obj):
        return bool(obj.image)
    has_image.boolean = True
    has_image.short_description = 'Image'

    def has_icon(self, obj):
        return bool(obj.icon)
    has_icon.boolean = True
    has_icon.short_description = 'Icon'


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    """Admin interface for Product"""
    list_display = ('name', 'vendor', 'category', 'price', 'status', 'quantity_in_stock', 'rating', 'created_at')
    list_filter = ('category', 'vendor', 'status', 'is_featured', 'created_at')
    search_fields = ('name', 'sku', 'description')
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ('product_id', 'created_at', 'updated_at', 'rating', 'total_sold')
    
    fieldsets = (
        ('Product Information', {
            'fields': ('product_id', 'vendor', 'category', 'name', 'slug', 'description',
                      'sku', 'main_image')
        }),
        ('Pricing', {
            'fields': ('price', 'cost_price', 'discount_price')
        }),
        ('Inventory', {
            'fields': ('quantity_in_stock', 'status')
        }),
        ('Specifications', {
            'fields': ('weight', 'dimensions'),
            'classes': ('collapse',)
        }),
        ('Performance', {
            'fields': ('is_featured', 'rating', 'total_sold'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    """Admin interface for ProductImage"""
    list_display = ('product', 'alt_text', 'is_primary', 'created_at')
    list_filter = ('product', 'is_primary', 'created_at')
    search_fields = ('product__name', 'alt_text')


@admin.register(ProductAttribute)
class ProductAttributeAdmin(admin.ModelAdmin):
    """Admin interface for ProductAttribute"""
    list_display = ('product', 'name', 'value')
    list_filter = ('product', 'name')
    search_fields = ('product__name', 'name', 'value')
