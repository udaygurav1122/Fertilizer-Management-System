from django.db import models


class Supplier(models.Model):
    """
    Fertilizer supplier / vendor.
    Mapped from frontend: Supplier interface in types/index.ts and Suppliers.tsx page.
    """
    SUPPLIER_TYPE_CHOICES = [
        ('Manufacturer', 'Manufacturer'),
        ('Distributor', 'Distributor'),
        ('Wholesaler', 'Wholesaler'),
        ('Agent', 'Agent'),
    ]

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    name = models.CharField(max_length=255)
    contact_person = models.CharField(max_length=100, blank=True)
    mobile = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    supplier_type = models.CharField(max_length=50, choices=SUPPLIER_TYPE_CHOICES, default='Distributor')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    # Financial summary fields (computed from purchases)
    total_purchases = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_paid = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    outstanding = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Supplier'
        verbose_name_plural = 'Suppliers'
        ordering = ['name']

    def __str__(self):
        return self.name
