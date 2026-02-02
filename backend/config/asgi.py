import os
import django

from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter

from apps.accounts.middleware import TokenAuthMiddlewareStack
from apps.cart.routing import websocket_urlpatterns as cart_websocket_urlpatterns
from apps.orders.routing import websocket_urlpatterns as orders_websocket_urlpatterns
from apps.dashboard.routing import websocket_urlpatterns as dashboard_websocket_urlpatterns


# =========================
# Django setup
# =========================

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

django_asgi_app = get_asgi_application()


# =========================
# Application routing
# =========================

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": TokenAuthMiddlewareStack(
        URLRouter(
            cart_websocket_urlpatterns
            + orders_websocket_urlpatterns
            + dashboard_websocket_urlpatterns
        )
    ),
})
