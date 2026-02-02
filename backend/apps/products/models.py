from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

from apps.vendors.models import Vendor
import uuid

class Category(models.Model):
    """Product categories with hierarchical support"""
    CATEGORY_TYPES = (
        ('men', 'For Men'),
        ('women', 'For Women'),
        ('kids', 'For Kids'),
        ('boys', 'Boys'),
        ('girls', 'Girls'),
        ('other', 'Other'),
    )
    
    category_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    slug = models.SlugField(unique=True)
    image = models.ImageField(upload_to='categories/', null=True, blank=True)
    icon = models.ImageField(upload_to='category-icons/', null=True, blank=True, help_text="Icon to differentiate category type (e.g., boy/girl icons)")
    category_type = models.CharField(max_length=20, choices=CATEGORY_TYPES, default='other', help_text="Category type for filtering")
    
    # Hierarchical relationships
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='children')
    
    # Search optimization
    search_aliases = models.TextField(blank=True, help_text="Comma-separated alternative names (e.g., 'guys,gentlemen' for men)")
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']
        unique_together = ('parent', 'name')
    
    def __str__(self):
        if self.parent:
            return f"{self.parent.name} - {self.name}"
        return self.name
    
    def get_ancestors(self):
        """Get all parent categories"""
        ancestors = []
        current = self.parent
        while current:
            ancestors.insert(0, current)
            current = current.parent
        return ancestors
    
    def get_all_children(self):
        """Get all child categories recursively"""
        all_children = list(self.children.all())
        for child in self.children.all():
            all_children.extend(child.get_all_children())
        return all_children
    
    def get_search_terms(self):
        """Get all searchable terms including aliases"""
        terms = [self.name.lower()]
        if self.search_aliases:
            terms.extend([alias.strip().lower() for alias in self.search_aliases.split(',')])
        return terms


class Product(models.Model):
    """Product listing model"""
    STATUS_CHOICES = (
        ('available', 'Available'),
        ('out_of_stock', 'Out of Stock'),
        ('discontinued', 'Discontinued'),
    )
    
    product_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='products')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='products')
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    cost_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)], null=True, blank=True)
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    quantity_in_stock = models.IntegerField(validators=[MinValueValidator(0)], default=0)
    main_image = models.ImageField(upload_to='products/')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    sku = models.CharField(max_length=100, unique=True)
    weight = models.FloatField(null=True, blank=True)
    dimensions = models.CharField(max_length=100, blank=True)
    is_featured = models.BooleanField(default=False)
    rating = models.FloatField(default=0, validators=[MinValueValidator(0), MaxValueValidator(5)])
    total_sold = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['category', 'status']),
            models.Index(fields=['vendor']),
            models.Index(fields=['-created_at']),
        ]
    
    def __str__(self):
        return self.name
    
    def get_discount_percentage(self):
        if self.discount_price and self.price:
            return round(((self.price - self.discount_price) / self.price) * 100, 2)
        return 0


class ProductImage(models.Model):
    """Additional product images"""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='products/')
    alt_text = models.CharField(max_length=255, blank=True)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['is_primary', 'created_at']
    
    def __str__(self):
        return f"Image for {self.product.name}"


class ProductAttribute(models.Model):
    """Product attributes like size, color, etc."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='attributes')
    name = models.CharField(max_length=100)
    value = models.CharField(max_length=255)
    
    class Meta:
        unique_together = ('product', 'name', 'value')
    
    def __str__(self):
        return f"{self.name}: {self.value}"
