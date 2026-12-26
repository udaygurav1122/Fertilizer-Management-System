from django.db import models
from customers.models import Customer


class Payment(models.Model):
    """
    Customer payment record (payment received from customer).
    Mapped from frontend: Payment interface in types/index.ts and Payments.tsx page.
    """
    PAYMENT_METHOD_CHOICES = [
        ('Cash', 'Cash'),
        ('UPI', 'UPI'),
        ('Bank Transfer', 'Bank Transfer'),
        ('Card', 'Card'),
        ('Cheque', 'Cheque'),
    ]

    payment_id = models.CharField(max_length=30, unique=True)       # e.g. PAY-001
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='payments')
    # Optional link to a specific invoice (from sales app)
    invoice = models.ForeignKey(
        'sales.Sale',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments'
    )
    payment_date = models.DateField()
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='Cash')
    transaction_ref = models.CharField(max_length=100, blank=True)  # UPI Ref / Cheque No.
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['-payment_date']

    def __str__(self):
        return f"{self.payment_id} — {self.customer.name} ₹{self.amount}"
