from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from apps.orders.models import Order
from apps.accounts.models import CustomUser
from apps.products.models import Product
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from apps.orders.serializers import OrderSerializer # Using OrderSerializer for dashboard updates


def send_dashboard_update(message_type, payload):
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        "admin_dashboard",
        {
            "type": "dashboard_update",
            "message": {"type": message_type, "payload": payload},
        },
    )

@receiver(post_save, sender=Order)
def order_post_save(sender, instance, created, **kwargs):
    if created:
        send_dashboard_update("new_order", OrderSerializer(instance).data)
    else:
        # For updates, we can send the updated order status
        send_dashboard_update("order_updated", OrderSerializer(instance).data)

@receiver(post_save, sender=CustomUser)
def user_post_save(sender, instance, created, **kwargs):
    if created:
        # You might want to send less sensitive data for users
        send_dashboard_update("new_user", {"id": instance.id, "email": instance.email, "is_staff": instance.is_staff, "date_joined": str(instance.date_joined)})

@receiver(post_save, sender=Product)
def product_post_save(sender, instance, created, **kwargs):
    if created:
        send_dashboard_update("new_product", {"id": instance.id, "name": instance.name, "price": str(instance.price)})
    else:
        send_dashboard_update("product_updated", {"id": instance.id, "name": instance.name, "price": str(instance.price)})

@receiver(post_delete, sender=Product)
def product_post_delete(sender, instance, **kwargs):
    send_dashboard_update("product_deleted", {"id": instance.id, "name": instance.name})
