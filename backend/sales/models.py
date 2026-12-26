from django.db import models
from customers.models import Customer
from products.models import Product


class Sale(models.Model):
    """
    Sales invoice / billing record.
    Mapped from frontend: Sale interface in types/index.ts and Sales.tsx page.
    """
    PAYMENT_STATUS_CHOICES = [
        ('paid', 'Paid'),
        ('partial', 'Partial'),
        ('pending', 'Pending'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('Cash', 'Cash'),
        ('UPI', 'UPI'),
        ('Bank Transfer', 'Bank Transfer'),
        ('Card', 'Card'),
        ('Cheque', 'Cheque'),
    ]

    invoice_number = models.CharField(max_length=30, unique=True)   # e.g. INV-1001
    invoice_date = models.DateField()
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='sales')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    paid_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    outstanding_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    payment_status = models.CharField(max_length=10, choices=PAYMENT_STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Sale'
        verbose_name_plural = 'Sales'
        ordering = ['-invoice_date']

    def __str__(self):
        return f"{self.invoice_number} — {self.customer.name}"


class SaleItem(models.Model):
    """
    Individual line item in a sales invoice.
    Mapped from frontend: SaleItem interface in types/index.ts.
    """
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='sale_items')
    quantity = models.PositiveIntegerField(default=1)
    rate = models.DecimalField(max_digits=10, decimal_places=2, default=0)      # selling price per unit
    discount = models.DecimalField(max_digits=5, decimal_places=2, default=0)   # discount %
    gst = models.DecimalField(max_digits=5, decimal_places=2, default=0)        # GST %
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        verbose_name = 'Sale Item'
        verbose_name_plural = 'Sale Items'

    def __str__(self):
        return f"{self.product.name} x {self.quantity} (Invoice: {self.sale.invoice_number})"
