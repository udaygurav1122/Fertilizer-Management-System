from django.db.models import Sum
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from api_helpers import get_request_data, serialize_value, server_error_response, to_int
from customers.models import Customer
from expenses.models import Expense
from inventory.models import InventoryItem
from products.models import Product
from purchases.models import Purchase
from sales.models import Sale
from suppliers.models import Supplier
from .models import Shop


def shop_to_dict(shop):
    return {
        'id': shop.id,
        'name': shop.name,
        'address': shop.address,
        'location': shop.location,
        'phone': shop.phone,
        'email': shop.email,
        'gst_number': shop.gst_number,
        'logo': shop.logo.url if shop.logo else None,
        'invoice_prefix': shop.invoice_prefix,
        'invoice_next_number': shop.invoice_next_number,
        'terms_and_conditions': shop.terms_and_conditions,
        'enable_thermal_printer': shop.enable_thermal_printer,
        'enable_signature_stamp': shop.enable_signature_stamp,
        'enable_whatsapp_alerts': shop.enable_whatsapp_alerts,
        'enable_sms_alerts': shop.enable_sms_alerts,
        'low_stock_threshold': shop.low_stock_threshold,
        'overdue_reminder_days': shop.overdue_reminder_days,
        'created_at': serialize_value(shop.created_at),
        'updated_at': serialize_value(shop.updated_at),
    }


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def shop_detail(request):
    try:
        shop = Shop.objects.first()
        if not shop:
            shop = Shop.objects.create(name='FertilizerPro Agro Center', location='Ranna Belagali')

        if request.method == 'GET':
            return Response({'status': True, 'data': shop_to_dict(shop)}, status=status.HTTP_200_OK)

        data = get_request_data(request)
        text_fields = [
            'name', 'address', 'location', 'phone', 'email',
            'gst_number', 'invoice_prefix', 'terms_and_conditions',
        ]
        for field in text_fields:
            if field in data:
                setattr(shop, field, str(data[field] or ''))

        bool_fields = [
            'enable_thermal_printer', 'enable_signature_stamp',
            'enable_whatsapp_alerts', 'enable_sms_alerts',
        ]
        for field in bool_fields:
            if field in data:
                setattr(shop, field, bool(data[field]))

        if 'invoice_next_number' in data:
            shop.invoice_next_number = to_int(data['invoice_next_number'], shop.invoice_next_number)
        if 'low_stock_threshold' in data:
            shop.low_stock_threshold = to_int(data['low_stock_threshold'], shop.low_stock_threshold)
        if 'overdue_reminder_days' in data:
            shop.overdue_reminder_days = to_int(data['overdue_reminder_days'], shop.overdue_reminder_days)

        shop.save()
        return Response({'status': True, 'data': shop_to_dict(shop)}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    try:
        today = timezone.localdate()
        today_sales = Sale.objects.filter(invoice_date=today).aggregate(total=Sum('total_amount'))['total'] or 0
        month_sales = Sale.objects.filter(
            invoice_date__year=today.year, invoice_date__month=today.month
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        total_sales = Sale.objects.aggregate(total=Sum('total_amount'))['total'] or 0
        total_purchases = Purchase.objects.aggregate(total=Sum('total_amount'))['total'] or 0
        total_expenses = Expense.objects.aggregate(total=Sum('amount'))['total'] or 0
        total_receivables = Customer.objects.aggregate(total=Sum('outstanding'))['total'] or 0
        overdue_receivables = Customer.objects.aggregate(total=Sum('overdue'))['total'] or 0
        total_payables = Supplier.objects.aggregate(total=Sum('outstanding'))['total'] or 0
        low_stock_count = InventoryItem.objects.filter(status__in=['low_stock', 'out_of_stock']).count()

        return Response({
            'status': True,
            'data': {
                'today_sales': float(today_sales),
                'month_sales': float(month_sales),
                'total_sales': float(total_sales),
                'total_purchases': float(total_purchases),
                'total_expenses': float(total_expenses),
                'total_receivables': float(total_receivables),
                'overdue_receivables': float(overdue_receivables),
                'total_payables': float(total_payables),
                'total_products': Product.objects.count(),
                'total_customers': Customer.objects.count(),
                'total_suppliers': Supplier.objects.count(),
                'low_stock_count': low_stock_count,
            },
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_query(request):
    try:
        data = get_request_data(request)
        query = str(data.get('query', '')).strip()
        lower = query.lower()
        shop = Shop.objects.first()
        shop_name = shop.name if shop else 'FertilizerPro'

        if 'low' in lower or 'stock' in lower:
            low_items = list(
                InventoryItem.objects.select_related('product')
                .filter(status__in=['low_stock', 'out_of_stock'])[:5]
            )
            if low_items:
                names = ', '.join(f"{item.product.name} ({item.available_stock})" for item in low_items)
                reply = f"Low stock items in {shop_name}: {names}."
            else:
                reply = f"All {Product.objects.count()} products in {shop_name} are currently well stocked."
        elif 'overdue' in lower or 'due' in lower or 'farmer' in lower or 'customer' in lower:
            overdue_customers = list(Customer.objects.filter(overdue__gt=0).order_by('-overdue')[:5])
            if overdue_customers:
                summary = ', '.join(f"{c.name} (₹{float(c.overdue):,.2f})" for c in overdue_customers)
                reply = f"Top overdue farmer accounts: {summary}."
            else:
                reply = 'No overdue customer balances found.'
        elif 'sale' in lower or 'revenue' in lower or 'summary' in lower:
            total_sales = Sale.objects.aggregate(total=Sum('total_amount'))['total'] or 0
            total_expenses = Expense.objects.aggregate(total=Sum('amount'))['total'] or 0
            reply = (
                f"{shop_name} summary: Total Sales ₹{float(total_sales):,.2f}, "
                f"Expenses ₹{float(total_expenses):,.2f}, "
                f"Active Products: {Product.objects.count()}, Farmers: {Customer.objects.count()}."
            )
        else:
            reply = (
                f"Analyzed {shop_name}: {Product.objects.count()} active products, "
                f"{Customer.objects.count()} customers, and {Sale.objects.count()} sales invoices."
            )

        return Response({'status': True, 'query': query, 'answer': reply}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
