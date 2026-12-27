from decimal import Decimal
from django.db import transaction
from django.db.models import CharField, Q
from django.db.models.functions import Cast
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from api_helpers import (
    error_response,
    format_date_ddmmyyyy,
    get_request_data,
    not_found_response,
    paginated_response,
    parse_date_val,
    serialize_value,
    server_error_response,
    to_decimal,
    to_int,
)
from customers.models import Customer
from inventory.models import InventoryItem
from products.models import Product
from transactions.models import Transaction
from .models import Sale, SaleItem


def sale_to_dict(sale):
    return {
        'id': sale.id,
        'invoice_number': sale.invoice_number,
        'invoice_date': format_date_ddmmyyyy(sale.invoice_date),
        'customer_id': sale.customer_id,
        'customer_name': sale.customer.name if sale.customer else None,
        'total_amount': serialize_value(sale.total_amount),
        'paid_amount': serialize_value(sale.paid_amount),
        'outstanding_amount': serialize_value(sale.outstanding_amount),
        'payment_status': sale.payment_status,
        'payment_method': sale.payment_method,
        'notes': sale.notes,
        'items': [
            {
                'id': item.id,
                'product_id': item.product_id,
                'product_name': item.product.name if item.product else None,
                'quantity': item.quantity,
                'rate': serialize_value(item.rate),
                'discount': serialize_value(item.discount),
                'gst': serialize_value(item.gst),
                'total': serialize_value(item.total),
            }
            for item in sale.items.select_related('product').all()
        ],
        'created_at': serialize_value(sale.created_at),
        'updated_at': serialize_value(sale.updated_at),
    }


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def sale_list_create(request):
    try:
        if request.method == 'GET':
            queryset = (
                Sale.objects.annotate(invoice_date_str=Cast('invoice_date', CharField()))
                .select_related('customer')
                .prefetch_related('items__product')
                .all()
            )
            search = (request.GET.get('search') or '').strip()
            status_filter = (request.GET.get('payment_status') or request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(invoice_number__icontains=search)
                    | Q(customer__name__icontains=search)
                    | Q(customer__mobile__icontains=search)
                    | Q(invoice_date_str__icontains=search)
                )
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(payment_status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, sale_to_dict)

        data = get_request_data(request)
        customer_id = data.get('customer_id') or data.get('customer')
        customer = Customer.objects.filter(pk=customer_id).first()
        if not customer:
            return not_found_response('Customer')

        invoice_number = str(data.get('invoice_number', '')).strip() or f"INV-{1000 + Sale.objects.count() + 1}"
        if Sale.objects.filter(invoice_number=invoice_number).exists():
            return error_response(f'Invoice {invoice_number} already exists')

        items_data = data.get('items') or []
        inv_date = parse_date_val(data.get('invoice_date'), timezone.localdate())
        paid_amount = to_decimal(data.get('paid_amount', 0))

        with transaction.atomic():
            sale = Sale.objects.create(
                invoice_number=invoice_number,
                invoice_date=inv_date,
                customer=customer,
                total_amount=to_decimal(data.get('total_amount', 0)),
                paid_amount=paid_amount,
                outstanding_amount=Decimal('0'),
                payment_status=str(data.get('payment_status', 'pending')) or 'pending',
                payment_method=str(data.get('payment_method', 'Cash')),
                notes=str(data.get('notes', '')),
            )

            computed_total = Decimal('0')
            for raw_item in items_data:
                product_id = raw_item.get('product_id') or raw_item.get('product')
                product = Product.objects.filter(pk=product_id).first()
                if not product:
                    continue
                qty = max(1, to_int(raw_item.get('quantity', 1), 1))
                rate = to_decimal(raw_item.get('rate', product.selling_price))
                discount = to_decimal(raw_item.get('discount', 0))
                gst = to_decimal(raw_item.get('gst', product.gst_rate))
                line_total = to_decimal(raw_item.get('total', 0))
                if line_total == 0:
                    subtotal = qty * rate * (Decimal('1') - discount / Decimal('100'))
                    line_total = subtotal * (Decimal('1') + gst / Decimal('100'))

                SaleItem.objects.create(
                    sale=sale,
                    product=product,
                    quantity=qty,
                    rate=rate,
                    discount=discount,
                    gst=gst,
                    total=line_total,
                )
                computed_total += line_total

                product.stock = max(0, product.stock - qty)
                product.save(update_fields=['stock', 'updated_at'])
                inv, _ = InventoryItem.objects.get_or_create(
                    product=product,
                    defaults={'available_stock': product.stock, 'min_stock': product.min_stock_level},
                )
                inv.available_stock = product.stock
                inv.update_status()
                inv.save()

            if computed_total > 0 and sale.total_amount == 0:
                sale.total_amount = computed_total

            sale.outstanding_amount = max(Decimal('0'), sale.total_amount - sale.paid_amount)
            if sale.outstanding_amount == 0 and sale.total_amount > 0:
                sale.payment_status = 'paid'
            elif sale.paid_amount > 0:
                sale.payment_status = 'partial'
            else:
                sale.payment_status = 'pending'
            sale.save()

            customer.total_purchases += sale.total_amount
            customer.total_paid += sale.paid_amount
            customer.outstanding = max(Decimal('0'), customer.total_purchases - customer.total_paid)
            customer.save(update_fields=['total_purchases', 'total_paid', 'outstanding', 'updated_at'])

            Transaction.objects.create(
                date=inv_date,
                type='sale',
                description=f'Sale {sale.invoice_number} to {customer.name}',
                amount=sale.total_amount,
                balance=customer.outstanding,
                reference=sale.invoice_number,
                customer=customer,
            )

        return Response({'status': True, 'data': sale_to_dict(sale)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def sale_detail(request, pk):
    try:
        sale = Sale.objects.select_related('customer').prefetch_related('items__product').filter(pk=pk).first()
        if not sale:
            return not_found_response('Sale')

        if request.method == 'GET':
            return Response({'status': True, 'data': sale_to_dict(sale)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            if 'paid_amount' in data:
                sale.paid_amount = to_decimal(data['paid_amount'], sale.paid_amount)
            if 'total_amount' in data:
                sale.total_amount = to_decimal(data['total_amount'], sale.total_amount)
            if 'payment_method' in data:
                sale.payment_method = str(data['payment_method'] or '')
            if 'notes' in data:
                sale.notes = str(data['notes'] or '')
            if 'invoice_date' in data:
                sale.invoice_date = parse_date_val(data['invoice_date'], sale.invoice_date)

            sale.outstanding_amount = max(Decimal('0'), sale.total_amount - sale.paid_amount)
            if 'payment_status' in data:
                sale.payment_status = str(data['payment_status'])
            elif sale.outstanding_amount == 0 and sale.total_amount > 0:
                sale.payment_status = 'paid'
            elif sale.paid_amount > 0:
                sale.payment_status = 'partial'
            else:
                sale.payment_status = 'pending'

            sale.save()
            return Response({'status': True, 'data': sale_to_dict(sale)}, status=status.HTTP_200_OK)

        sale.delete()
        return Response({'status': True, 'message': 'Sale deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
