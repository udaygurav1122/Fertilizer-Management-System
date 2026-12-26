from django.db import models


class MasterDataEntry(models.Model):
    """
    Generic master data / lookup values that can be configured by the shop admin.
    Mapped from frontend: MasterData.tsx page (Product Masters, Business Masters, Location Masters).

    Covers:
      Product Masters  — Product Categories, Fertilizer Types, Brands, Grades, Units
      Business Masters — Payment Methods, GST Rates, Customer Types, Supplier Types, Expense Categories
      Location Masters — States, Districts, Taluks, Villages
    """
    SECTION_CHOICES = [
        ('product_categories', 'Product Categories'),
        ('fertilizer_types', 'Fertilizer Types'),
        ('brands', 'Brands'),
        ('grades', 'Grades'),
        ('units', 'Units'),
        ('payment_methods', 'Payment Methods'),
        ('gst_rates', 'Tax / GST Rates'),
        ('customer_types', 'Customer Types'),
        ('supplier_types', 'Supplier Types'),
        ('expense_categories', 'Expense Categories'),
        ('states', 'States'),
        ('districts', 'Districts'),
        ('taluks', 'Taluks'),
        ('villages', 'Villages'),
    ]

    section = models.CharField(max_length=30, choices=SECTION_CHOICES)
    value = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Master Data Entry'
        verbose_name_plural = 'Master Data Entries'
        unique_together = ('section', 'value')
        ordering = ['section', 'sort_order', 'value']

    def __str__(self):
        return f"[{self.get_section_display()}] {self.value}"
