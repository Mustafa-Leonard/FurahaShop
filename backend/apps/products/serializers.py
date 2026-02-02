from rest_framework import serializers
from .models import Category, Product, ProductImage, ProductAttribute


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for Category model"""
    parent_name = serializers.CharField(source='parent.name', read_only=True)
    children = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = [
            'category_id', 'id', 'name', 'description', 'slug', 'image', 'icon',
            'category_type', 'parent', 'parent_name', 'search_aliases', 
            'children', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['category_id', 'id', 'created_at', 'updated_at']
    
    def get_children(self, obj):
        """Recursively get child categories"""
        if obj.children.exists():
            return CategorySerializer(obj.children.all(), many=True).data
        return []


class CategoryDetailSerializer(CategorySerializer):
    """Detailed serializer for Category with full hierarchy"""
    ancestors = serializers.SerializerMethodField()
    all_children = serializers.SerializerMethodField()
    
    class Meta(CategorySerializer.Meta):
        fields = CategorySerializer.Meta.fields + ['ancestors', 'all_children']
    
    def get_ancestors(self, obj):
        """Get parent hierarchy"""
        ancestors = obj.get_ancestors()
        return CategorySerializer(ancestors, many=True).data
    
    def get_all_children(self, obj):
        """Get all descendants"""
        all_children = obj.get_all_children()
        return CategorySerializer(all_children, many=True).data


class ProductImageSerializer(serializers.ModelSerializer):
    """Serializer for ProductImage model"""
    
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary']


class ProductAttributeSerializer(serializers.ModelSerializer):
    """Serializer for ProductAttribute model"""
    
    class Meta:
        model = ProductAttribute
        fields = ['id', 'name', 'value']


class ProductSerializer(serializers.ModelSerializer):
    """Serializer for Product model"""
    images = ProductImageSerializer(many=True, read_only=True)
    attributes = ProductAttributeSerializer(many=True, read_only=True)
    vendor_name = serializers.CharField(source='vendor.business_name', read_only=True)
    category_name = serializers.SerializerMethodField()
    discount_percentage = serializers.SerializerMethodField()
    slug = serializers.SlugField(required=False, allow_blank=True)
    sku = serializers.CharField(max_length=100, required=False, allow_blank=True)
    
    class Meta:
        model = Product
        fields = [
            'product_id', 'vendor', 'vendor_name', 'category', 'category_name',
            'name', 'slug', 'description', 'price', 'cost_price', 'discount_price',
            'quantity_in_stock', 'main_image', 'status', 'sku', 'weight',
            'dimensions', 'is_featured', 'rating', 'total_sold',
            'images', 'attributes', 'discount_percentage',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['product_id', 'vendor', 'vendor_name', 'rating', 'total_sold', 'created_at', 'updated_at']
    
    def get_category_name(self, obj):
        return obj.category.name if obj.category else None

    def get_discount_percentage(self, obj):
        return obj.get_discount_percentage()


class ProductDetailSerializer(ProductSerializer):
    """Detailed serializer for Product"""
    
    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields
