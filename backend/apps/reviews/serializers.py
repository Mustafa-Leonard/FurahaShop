from rest_framework import serializers
from .models import Review, ReviewImage, ReviewReply


class ReviewImageSerializer(serializers.ModelSerializer):
    """Serializer for ReviewImage model"""
    
    class Meta:
        model = ReviewImage
        fields = ['id', 'image', 'uploaded_at']
        read_only_fields = ['uploaded_at']


class ReviewReplySerializer(serializers.ModelSerializer):
    """Serializer for ReviewReply model"""
    vendor_name = serializers.CharField(source='vendor.business_name', read_only=True)
    
    class Meta:
        model = ReviewReply
        fields = ['reply_id', 'content', 'vendor', 'vendor_name', 'created_at', 'updated_at']
        read_only_fields = ['reply_id', 'vendor', 'created_at', 'updated_at']


class ReviewSerializer(serializers.ModelSerializer):
    """Serializer for Review model"""
    images = ReviewImageSerializer(many=True, read_only=True)
    replies = ReviewReplySerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source='customer.get_full_name', read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)
    
    class Meta:
        model = Review
        fields = [
            'review_id', 'product', 'product_name', 'customer', 'customer_name',
            'rating', 'title', 'content', 'helpful_count', 'unhelpful_count',
            'is_verified_purchase', 'is_approved', 'images', 'replies',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'review_id', 'customer', 'helpful_count', 'unhelpful_count',
            'is_verified_purchase', 'is_approved', 'created_at', 'updated_at'
        ]


class CreateReviewSerializer(serializers.Serializer):
    """Serializer for creating reviews"""
    product_id = serializers.IntegerField()
    rating = serializers.IntegerField(min_value=1, max_value=5)
    title = serializers.CharField(max_length=200)
    content = serializers.CharField()
