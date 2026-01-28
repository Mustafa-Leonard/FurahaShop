import json
from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import sync_to_async

class OrderConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        if self.user.is_authenticated:
            self.user_group_name = f"orders_{self.user.id}"
            await self.channel_layer.group_add(
                self.user_group_name,
                self.channel_name
            )
            # If user is admin, also add to admin_orders group
            if self.user.is_staff:
                self.admin_group_name = "admin_orders"
                await self.channel_layer.group_add(
                    self.admin_group_name,
                    self.channel_name
                )
            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if self.user.is_authenticated:
            await self.channel_layer.group_discard(
                self.user_group_name,
                self.channel_name
            )
            if self.user.is_staff:
                await self.channel_layer.group_discard(
                    self.admin_group_name,
                    self.channel_name
                )

    async def receive(self, text_data):
        # We don't expect to receive messages from the frontend for order updates
        pass

    async def order_update(self, event):
        message = event["message"]
        await self.send(text_data=json.dumps(message))

    async def order_status_update(self, event):
        message = event["message"]
        await self.send(text_data=json.dumps(message))