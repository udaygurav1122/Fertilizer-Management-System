from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    """
    Extended profile for each Django user.
    Mapped from frontend: User interface in types/index.ts and Settings.tsx (roles/staff).
    """
    ROLE_CHOICES = [
        ('Administrator', 'Administrator'),
        ('Admin', 'Admin'),
        ('Manager', 'Manager'),
        ('Accountant', 'Accountant'),
        ('Cashier', 'Cashier'),
        ('Store Keeper', 'Store Keeper'),
        ('Labour', 'Labour'),
        ('Worker', 'Worker'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    # Link user to a shop (multi-shop support ready)
    shop = models.ForeignKey(
        'shop.Shop',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='staff'
    )
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='Administrator')
    phone = models.CharField(max_length=20, blank=True)
    is_active_staff = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'

    def __str__(self):
        return f"{self.user.username} ({self.role})"
