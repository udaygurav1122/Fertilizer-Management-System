from django.db import models
from products.models import Product


class InventoryItem(models.Model):
    """
    Current stock level / inventory tracking for each product.
    Mapped from frontend: InventoryItem interface in types/index.ts and Inventory.tsx page.
    """
    STOCK_STATUS_CHOICES = [
        ('in_stock', 'In Stock'),
        ('low_stock', 'Low Stock'),
        ('out_of_stock', 'Out of Stock'),
    ]

    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name='inventory')
    available_stock = models.PositiveIntegerField(default=0)
    min_stock = models.PositiveIntegerField(default=0)  # minimum reorder level
    status = models.CharField(max_length=15, choices=STOCK_STATUS_CHOICES, default='in_stock')
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Inventory Item'
        verbose_name_plural = 'Inventory Items'

    def __str__(self):
        return f"{self.product.name} — {self.available_stock} units ({self.status})"

    def update_status(self):
        """Auto-compute stock status based on available_stock vs min_stock."""
        if self.available_stock == 0:
            self.status = 'out_of_stock'
        elif self.available_stock < self.min_stock:
            self.status = 'low_stock'
        else:
            self.status = 'in_stock'
