from django.db import models
from customers.models import Customer


class Message(models.Model):
    """
    Customer communication / notification record (WhatsApp, SMS, Email).
    Mapped from frontend: Message interface in types/index.ts and Messages.tsx page.
    """
    MESSAGE_TYPE_CHOICES = [
        ('WhatsApp', 'WhatsApp'),
        ('SMS', 'SMS'),
        ('Email', 'Email'),
    ]

    STATUS_CHOICES = [
        ('sent', 'Sent'),
        ('pending', 'Pending'),
        ('failed', 'Failed'),
    ]

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='messages')
    email = models.EmailField(blank=True)
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPE_CHOICES, default='WhatsApp')
    subject = models.CharField(max_length=255, blank=True)
    related_invoice = models.CharField(max_length=30, blank=True)   # Invoice number reference
    amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    body = models.TextField(blank=True)                             # Message content
    sent_date = models.DateTimeField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Message'
        verbose_name_plural = 'Messages'
        ordering = ['-sent_date']

    def __str__(self):
        return f"{self.message_type} to {self.customer.name} — {self.subject} ({self.status})"
