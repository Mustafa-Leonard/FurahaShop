import os

from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from apps.cart.routing import websocket_urlpatterns as cart_websocket_urlpatterns
from apps.orders.routing import websocket_urlpatterns as orders_websocket_urlpatterns
from apps.dashboard.routing import websocket_urlpatterns as dashboard_websocket_urlpatterns # Import dashboard routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(
            cart_websocket_urlpatterns + orders_websocket_urlpatterns + dashboard_websocket_urlpatterns # Combine urlpatterns
        )
    ),
})