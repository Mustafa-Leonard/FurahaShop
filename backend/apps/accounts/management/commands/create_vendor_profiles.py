from django.core.management.base import BaseCommand
from django.db import transaction
from apps.accounts.models import CustomUser
from apps.vendors.models import Vendor
import uuid


class Command(BaseCommand):
    help = 'Create vendor profiles for users who do not have one'

    def handle(self, *args, **options):
        """Create vendor profiles for all users without one"""
        users_without_vendors = CustomUser.objects.exclude(vendor_profile__isnull=False)
        
        if not users_without_vendors.exists():
            self.stdout.write(self.style.SUCCESS('All users already have vendor profiles!'))
            return
        
        created_count = 0
        failed_count = 0
        
        with transaction.atomic():
            for user in users_without_vendors:
                try:
                    Vendor.objects.create(
                        user=user,
                        business_name=f"{user.first_name} {user.last_name}".strip() or user.username,
                        business_license=f"LIC-{user.id}-{uuid.uuid4().hex[:8]}",
                        business_email=user.email,
                        business_phone="+1-000-000-0000",
                        bank_account_name=user.username,
                        bank_account_number="0000000000",
                        bank_name="Not Set",
                    )
                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(f'✓ Created vendor profile for: {user.username}')
                    )
                except Exception as e:
                    failed_count += 1
                    self.stdout.write(
                        self.style.ERROR(f'✗ Error creating vendor for {user.username}: {str(e)}')
                    )
        
        self.stdout.write(
            self.style.SUCCESS(f'\n✓ Successfully created {created_count} vendor profiles! ({failed_count} failed)')
        )
