from django.db import models
from customers.models import Customer
from suppliers.models import Supplier


class Transaction(models.Model):
    """
    General ledger / accounting transaction log.
    Mapped from frontend: Transaction interface in types/index.ts and Transactions.tsx page.
    """
    TRANSACTION_TYPE_CHOICES = [
        ('sale', 'Sale'),
        ('purchase', 'Purchase'),
        ('payment_received', 'Payment Received'),
        ('payment_made', 'Payment Made'),
        ('credit', 'Credit'),
        ('refund', 'Refund'),
        ('adjustment', 'Adjustment'),
    ]

    date = models.DateField()
    type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)
    description = models.CharField(max_length=500, blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)   # running balance
    reference = models.CharField(max_length=100, blank=True)                    # invoice/PO/payment number
    customer = models.ForeignKey(
        Customer, on_delete=models.SET_NULL, null=True, blank=True, related_name='transactions'
    )
    supplier = models.ForeignKey(
        Supplier, on_delete=models.SET_NULL, null=True, blank=True, related_name='transactions'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Transaction'
        verbose_name_plural = 'Transactions'
        ordering = ['-date', '-id']

    def __str__(self):
        return f"{self.date} | {self.type} | {self.reference} | ₹{self.amount}"
