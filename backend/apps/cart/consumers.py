import json
from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import sync_to_async

class CartConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        if self.user.is_authenticated:
            self.group_name = f"cart_{self.user.id}"
            await self.channel_layer.group_add(
                self.group_name,
                self.channel_name
            )
            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if self.user.is_authenticated:
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )

    @sync_to_async
    def add_item_to_cart(self, product_id):
        try:
            product = Product.objects.get(id=product_id)
            cart, created = Cart.objects.get_or_create(user=self.user)
            cart_item, item_created = CartItem.objects.get_or_create(
                cart=cart,
                product=product,
                defaults={'quantity': 1, 'price_at_addition': product.price}
            )
            if not item_created:
                cart_item.quantity += 1
                cart_item.save()
            return True, "Item added to cart successfully."
        except Product.DoesNotExist:
            return False, "Product not found."
        except Exception as e:
            return False, f"Error adding item to cart: {str(e)}"

    @sync_to_async
    def get_serialized_cart(self):
        try:
            cart = Cart.objects.get(user=self.user)
            # Assuming you have a CartSerializer and CartItemSerializer
            # For simplicity, we'll manually construct a dict for now
            cart_data = {
                "cart_id": str(cart.cart_id),
                "user": cart.user.username,
                "total_price": str(cart.get_total_price()),
                "total_items": cart.get_total_items(),
                "items": []
            }
            for item in cart.items.all():
                cart_data["items"].append({
                    "cart_item_id": str(item.cart_item_id),
                    "product_id": str(item.product.id),
                    "product_name": item.product.name,
                    "quantity": item.quantity,
                    "price_at_addition": str(item.price_at_addition),
                    "total_item_price": str(item.get_total_price())
                })
            return True, cart_data
        except Cart.DoesNotExist:
            return False, {"message": "Cart is empty."}
        except Exception as e:
            return False, {"message": f"Error serializing cart: {str(e)}"}

    async def receive(self, text_data):
        if not self.user.is_authenticated:
            await self.send(text_data=json.dumps({"error": "Authentication required."}))
            return

        data = json.loads(text_data)
        action = data.get('action')

        if action == 'add_item':
            product_id = data.get('product_id')
            if product_id:
                success, message = await self.add_item_to_cart(product_id)
                if success:
                    success_cart, cart_data = await self.get_serialized_cart()
                    if success_cart:
                        await self.channel_layer.group_send(
                            self.group_name,
                            {
                                'type': 'cart_update',
                                'message': {
                                    "status": "success",
                                    "action": "add_item",
                                    "message": message,
                                    "cart": cart_data
                                }
                            }
                        )
                    else:
                        await self.channel_layer.group_send(
                            self.group_name,
                            {
                                'type': 'cart_update',
                                'message': {
                                    "status": "error",
                                    "action": "add_item",
                                    "message": cart_data["message"]
                                }
                            }
                        )
                else:
                    await self.send(text_data=json.dumps({"status": "error", "action": "add_item", "message": message}))
            else:
                await self.send(text_data=json.dumps({"status": "error", "message": "product_id is required for add_item action."}))


    async def cart_update(self, event):
        message = event["message"]
        await self.send(text_data=json.dumps(message))