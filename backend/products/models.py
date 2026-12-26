from django.db import models


class Product(models.Model):
    """
    Fertilizer product catalog.
    Mapped from frontend: Product interface in types/index.ts and Products.tsx page.
    """
    CATEGORY_CHOICES = [
        ('Nitrogenous', 'Nitrogenous'),
        ('Phosphatic', 'Phosphatic'),
        ('Potassic', 'Potassic'),
        ('Complex', 'Complex'),
        ('Micronutrient', 'Micronutrient'),
        ('Organic', 'Organic'),
        ('Bio', 'Bio'),
    ]

    FERTILIZER_TYPE_CHOICES = [
        ('DAP', 'DAP'),
        ('Urea', 'Urea'),
        ('MOP', 'MOP'),
        ('NPK', 'NPK'),
        ('SSP', 'SSP'),
        ('TSP', 'TSP'),
        ('Zinc Sulphate', 'Zinc Sulphate'),
        ('Organic', 'Organic'),
        ('Bio Fertilizer', 'Bio Fertilizer'),
    ]

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)          # Product Code / SKU
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, blank=True)
    fertilizer_type = models.CharField(max_length=50, choices=FERTILIZER_TYPE_CHOICES, blank=True)
    brand = models.CharField(max_length=100, blank=True)
    grade = models.CharField(max_length=50, blank=True)
    unit = models.CharField(max_length=50, blank=True)           # e.g. Bag (50kg), Kg, Litre
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    selling_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    gst_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)  # GST % (0, 5, 12, 18, 28)
    min_stock_level = models.PositiveIntegerField(default=0)
    stock = models.PositiveIntegerField(default=0)               # current available stock
    batch_number = models.CharField(max_length=50, blank=True)
    mfg_date = models.DateField(null=True, blank=True)
    exp_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.code})"
