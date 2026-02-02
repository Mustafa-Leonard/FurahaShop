from django.db.models.signals import post_save
from django.dispatch import receiver
from rest_framework.authtoken.models import Token
from .models import CustomUser


@receiver(post_save, sender=CustomUser)
def create_auth_token(sender, instance=None, created=False, **kwargs):
    """Create a token for each new user"""
    if created:
        try:
            Token.objects.create(user=instance)
        except Exception as e:
            print(f"Error creating token: {e}")


@receiver(post_save, sender=CustomUser)
def create_vendor_profile(sender, instance=None, created=False, **kwargs):
    """Automatically create a vendor profile only for users with vendor type"""
    if created and instance.user_type == 'vendor':
        try:
            from apps.vendors.models import Vendor
            import uuid
            # Only create vendor profile if user type is vendor
            if not hasattr(instance, 'vendor_profile'):
                Vendor.objects.create(
                    user=instance,
                    business_name=f"{instance.first_name} {instance.last_name}".strip() or instance.username,
                    business_license=f"LIC-{instance.id}-{uuid.uuid4().hex[:8]}",  # Unique license
                    business_email=instance.email,
                    business_phone=instance.phone_number or "+1-000-000-0000",
                    bank_account_name=instance.username,
                    bank_account_number="0000000000",  # Default placeholder
                    bank_name="Not Set",  # Default placeholder
                )
                print(f"Vendor profile created for user: {instance.username}")
        except Exception as e:
            print(f"Error creating vendor profile: {e}")
