from django.db import models


class Expense(models.Model):
    """
    Business expense entry.
    Mapped from frontend: Expense interface in types/index.ts and Expenses.tsx page.
    """
    CATEGORY_CHOICES = [
        ('Transport', 'Transport'),
        ('Labour', 'Labour'),
        ('Warehouse', 'Warehouse'),
        ('Electricity', 'Electricity'),
        ('Maintenance', 'Maintenance'),
        ('Packaging', 'Packaging'),
        ('Other', 'Other'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('Cash', 'Cash'),
        ('UPI', 'UPI'),
        ('Bank Transfer', 'Bank Transfer'),
        ('Card', 'Card'),
        ('Cheque', 'Cheque'),
    ]

    expense_number = models.CharField(max_length=30, unique=True)   # e.g. EXP-001
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    date = models.DateField()
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='Cash')
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Expense'
        verbose_name_plural = 'Expenses'
        ordering = ['-date']

    def __str__(self):
        return f"{self.expense_number} — {self.category} ₹{self.amount}"
