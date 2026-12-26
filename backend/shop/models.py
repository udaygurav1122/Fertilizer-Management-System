from django.db import models


class Shop(models.Model):
    """
    Represents the fertilizer shop / business profile.
    Mapped from frontend: Shop interface (types/index.ts) and ShopDetails (ShopContext).
    """
    name = models.CharField(max_length=255)
    address = models.TextField(blank=True)
    location = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    logo = models.ImageField(upload_to='shop/logos/', null=True, blank=True)
    invoice_prefix = models.CharField(max_length=20, default='INV-')
    invoice_next_number = models.PositiveIntegerField(default=1)
    terms_and_conditions = models.TextField(blank=True)
    enable_thermal_printer = models.BooleanField(default=True)
    enable_signature_stamp = models.BooleanField(default=True)
    enable_whatsapp_alerts = models.BooleanField(default=True)
    enable_sms_alerts = models.BooleanField(default=True)
    low_stock_threshold = models.PositiveIntegerField(default=25)
    overdue_reminder_days = models.PositiveIntegerField(default=7)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Shop'
        verbose_name_plural = 'Shops'

    def __str__(self):
        return self.name
