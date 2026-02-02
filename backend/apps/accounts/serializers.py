from rest_framework import serializers
from .models import CustomUser


class CustomUserSerializer(serializers.ModelSerializer):
    """Serializer for CustomUser model"""
    
    class Meta:
        model = CustomUser
        fields = [
            'user_id', 'username', 'first_name', 'last_name', 'email',
            'phone_number', 'user_type', 'profile_picture', 'bio',
            'address', 'city', 'country', 'postal_code', 'is_verified',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['user_id', 'created_at', 'updated_at']


class CustomUserDetailSerializer(CustomUserSerializer):
    """Detailed serializer for CustomUser"""
    
    class Meta(CustomUserSerializer.Meta):
        fields = CustomUserSerializer.Meta.fields


class AdminUserSerializer(CustomUserSerializer):
    """Serializer for admin user management"""
    
    class Meta(CustomUserSerializer.Meta):
        fields = CustomUserSerializer.Meta.fields + [
            'is_staff', 'is_active', 'last_login'
        ]
        read_only_fields = CustomUserSerializer.Meta.read_only_fields + ['last_login']




class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(write_only=True, required=True, min_length=6)
    password_confirm = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = CustomUser
        fields = [
            'username', 'email', 'password', 'password_confirm', 
            'first_name', 'last_name', 'user_type', 'phone_number'
        ]
        extra_kwargs = {
            'username': {'required': True},
            'email': {'required': True},
            'phone_number': {'required': False, 'allow_blank': True},
            'first_name': {'required': False},
            'last_name': {'required': False},
        }
    
    def validate_username(self, value):
        """Validate that username is unique"""
        if CustomUser.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value
    
    def validate_email(self, value):
        """Validate that email is unique"""
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already exists")
        return value
    
    def validate(self, data):
        password = data.get('password')
        password_confirm = data.pop('password_confirm', password)
        
        if password != password_confirm:
            raise serializers.ValidationError({"password": "Passwords do not match"})
        return data
    
    def create(self, validated_data):
        # Extract password before calling create_user
        password = validated_data.pop('password')
        # Ensure username is set
        username = validated_data.get('username')
        if not username:
            raise serializers.ValidationError({"username": "Username is required"})
        user = CustomUser.objects.create_user(password=password, **validated_data)
        return user
