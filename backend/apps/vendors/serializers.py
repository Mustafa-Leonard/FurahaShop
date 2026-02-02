from rest_framework import serializers
from .models import Vendor


class VendorSerializer(serializers.ModelSerializer):
    """Serializer for Vendor model"""
    user_details = serializers.SerializerMethodField()
    
    class Meta:
        model = Vendor
        fields = [
            'vendor_id', 'user', 'user_details', 'business_name', 'business_description',
            'business_license', 'business_email', 'business_phone', 'store_logo',
            'store_banner', 'rating', 'total_products', 'total_sales',
            'commission_rate', 'is_verified', 'account_status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['vendor_id', 'created_at', 'updated_at', 'total_products', 'total_sales', 'rating']
    
    def get_user_details(self, obj):
        from apps.accounts.serializers import CustomUserSerializer
        return CustomUserSerializer(obj.user).data


class VendorDetailSerializer(VendorSerializer):
    """Detailed serializer for Vendor"""
    
    class Meta(VendorSerializer.Meta):
        fields = VendorSerializer.Meta.fields
