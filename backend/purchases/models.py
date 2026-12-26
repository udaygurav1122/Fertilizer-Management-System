from django.db import models
from suppliers.models import Supplier
from products.models import Product


class Purchase(models.Model):
    """
    Purchase order from a supplier.
    Mapped from frontend: Purchase interface in types/index.ts and Purchases.tsx page.
    """
    PAYMENT_STATUS_CHOICES = [
        ('paid', 'Paid'),
        ('partial', 'Partial'),
        ('pending', 'Pending'),
    ]

    purchase_number = models.CharField(max_length=30, unique=True)  # e.g. PO-001
    supplier = models.ForeignKey(Supplier, on_delete=models.PROTECT, related_name='purchases')
    purchase_date = models.DateField()
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    paid_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    outstanding_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    payment_status = models.CharField(max_length=10, choices=PAYMENT_STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Purchase'
        verbose_name_plural = 'Purchases'
        ordering = ['-purchase_date']

    def __str__(self):
        return f"{self.purchase_number} — {self.supplier.name}"


class PurchaseItem(models.Model):
    """
    Individual line item in a purchase order.
    Mapped from frontend: PurchaseItem interface in types/index.ts.
    """
    purchase = models.ForeignKey(Purchase, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='purchase_items')
    batch_number = models.CharField(max_length=50, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=5, decimal_places=2, default=0)   # discount %
    gst = models.DecimalField(max_digits=5, decimal_places=2, default=0)        # GST %
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        verbose_name = 'Purchase Item'
        verbose_name_plural = 'Purchase Items'

    def __str__(self):
        return f"{self.product.name} x {self.quantity} (PO: {self.purchase.purchase_number})"
