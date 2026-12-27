from decimal import Decimal
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_date_val, parse_json_body, serialize_value, to_decimal, to_int
from customers.models import Customer
from inventory.models import InventoryItem
from products.models import Product
from transactions.models import Transaction
from .models import Sale, SaleItem


def sale_to_dict(sale):
    return {
        'id': sale.id,
        'invoice_number': sale.invoice_number,
        'invoice_date': serialize_value(sale.invoice_date),
        'customer_id': sale.customer_id,
        'customer_name': sale.customer.name,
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
                'product_name': item.product.name,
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


@csrf_exempt
def sale_list_create(request):
    """List or create sales invoices without serializers."""
    if request.method == 'GET':
        qs = Sale.objects.select_related('customer').prefetch_related('items__product').all()
        status_val = request.GET.get('payment_status', '').strip()
        if status_val:
            qs = qs.filter(payment_status=status_val)
        return JsonResponse({'success': True, 'data': [sale_to_dict(s) for s in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        customer_id = data.get('customer_id') or data.get('customer')
        customer = Customer.objects.filter(pk=customer_id).first()
        if not customer:
            return not_found('Customer')

        invoice_number = str(data.get('invoice_number', '')).strip() or f"INV-{1000 + Sale.objects.count() + 1}"
        if Sale.objects.filter(invoice_number=invoice_number).exists():
            return JsonResponse({'success': False, 'message': f'Invoice {invoice_number} already exists'}, status=400)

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

        return JsonResponse({'success': True, 'data': sale_to_dict(sale)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def sale_detail(request, pk):
    """Retrieve, update, or delete a sale invoice by ID."""
    sale = Sale.objects.select_related('customer').prefetch_related('items__product').filter(pk=pk).first()
    if not sale:
        return not_found('Sale')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': sale_to_dict(sale)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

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
        return JsonResponse({'success': True, 'data': sale_to_dict(sale)})

    if request.method == 'DELETE':
        sale.delete()
        return JsonResponse({'success': True, 'message': 'Sale deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
