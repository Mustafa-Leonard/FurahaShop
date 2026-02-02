from django.urls import re_path
from .consumers import CartConsumer

websocket_urlpatterns = [
    re_path(r"^ws/cart/$", CartConsumer.as_asgi()),
]
