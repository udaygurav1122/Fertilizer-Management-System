from decimal import Decimal
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_date_val, parse_json_body, serialize_value, to_decimal, to_int
from inventory.models import InventoryItem
from products.models import Product
from suppliers.models import Supplier
from transactions.models import Transaction
from .models import Purchase, PurchaseItem


def purchase_to_dict(purchase):
    return {
        'id': purchase.id,
        'purchase_number': purchase.purchase_number,
        'supplier_id': purchase.supplier_id,
        'supplier_name': purchase.supplier.name,
        'purchase_date': serialize_value(purchase.purchase_date),
        'total_amount': serialize_value(purchase.total_amount),
        'paid_amount': serialize_value(purchase.paid_amount),
        'outstanding_amount': serialize_value(purchase.outstanding_amount),
        'payment_status': purchase.payment_status,
        'notes': purchase.notes,
        'items': [
            {
                'id': item.id,
                'product_id': item.product_id,
                'product_name': item.product.name,
                'batch_number': item.batch_number,
                'quantity': item.quantity,
                'purchase_price': serialize_value(item.purchase_price),
                'discount': serialize_value(item.discount),
                'gst': serialize_value(item.gst),
                'total': serialize_value(item.total),
            }
            for item in purchase.items.select_related('product').all()
        ],
        'created_at': serialize_value(purchase.created_at),
        'updated_at': serialize_value(purchase.updated_at),
    }


@csrf_exempt
def purchase_list_create(request):
    """List or create supplier purchases without serializers."""
    if request.method == 'GET':
        qs = Purchase.objects.select_related('supplier').prefetch_related('items__product').all()
        status_val = request.GET.get('payment_status', '').strip()
        if status_val:
            qs = qs.filter(payment_status=status_val)
        return JsonResponse({'success': True, 'data': [purchase_to_dict(p) for p in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        supplier_id = data.get('supplier_id') or data.get('supplier')
        supplier = Supplier.objects.filter(pk=supplier_id).first()
        if not supplier:
            return not_found('Supplier')

        purchase_number = str(data.get('purchase_number', '')).strip() or f"PO-{Purchase.objects.count() + 1:03d}"
        if Purchase.objects.filter(purchase_number=purchase_number).exists():
            return JsonResponse({'success': False, 'message': f'Purchase {purchase_number} already exists'}, status=400)

        items_data = data.get('items') or []
        p_date = parse_date_val(data.get('purchase_date'), timezone.localdate())
        paid_amount = to_decimal(data.get('paid_amount', 0))

        with transaction.atomic():
            purchase = Purchase.objects.create(
                purchase_number=purchase_number,
                supplier=supplier,
                purchase_date=p_date,
                total_amount=to_decimal(data.get('total_amount', 0)),
                paid_amount=paid_amount,
                outstanding_amount=Decimal('0'),
                payment_status=str(data.get('payment_status', 'pending')) or 'pending',
                notes=str(data.get('notes', '')),
            )

            computed_total = Decimal('0')
            for raw_item in items_data:
                product_id = raw_item.get('product_id') or raw_item.get('product')
                product = Product.objects.filter(pk=product_id).first()
                if not product:
                    continue
                qty = max(1, to_int(raw_item.get('quantity', 1), 1))
                price = to_decimal(raw_item.get('purchase_price', product.purchase_price))
                discount = to_decimal(raw_item.get('discount', 0))
                gst = to_decimal(raw_item.get('gst', product.gst_rate))
                line_total = to_decimal(raw_item.get('total', 0))
                if line_total == 0:
                    subtotal = qty * price * (Decimal('1') - discount / Decimal('100'))
                    line_total = subtotal * (Decimal('1') + gst / Decimal('100'))

                PurchaseItem.objects.create(
                    purchase=purchase,
                    product=product,
                    batch_number=str(raw_item.get('batch_number', product.batch_number)),
                    quantity=qty,
                    purchase_price=price,
                    discount=discount,
                    gst=gst,
                    total=line_total,
                )
                computed_total += line_total

                product.stock += qty
                product.save(update_fields=['stock', 'updated_at'])
                inv, _ = InventoryItem.objects.get_or_create(
                    product=product,
                    defaults={'available_stock': product.stock, 'min_stock': product.min_stock_level},
                )
                inv.available_stock = product.stock
                inv.update_status()
                inv.save()

            if computed_total > 0 and purchase.total_amount == 0:
                purchase.total_amount = computed_total

            purchase.outstanding_amount = max(Decimal('0'), purchase.total_amount - purchase.paid_amount)
            if purchase.outstanding_amount == 0 and purchase.total_amount > 0:
                purchase.payment_status = 'paid'
            elif purchase.paid_amount > 0:
                purchase.payment_status = 'partial'
            else:
                purchase.payment_status = 'pending'
            purchase.save()

            supplier.total_purchases += purchase.total_amount
            supplier.total_paid += purchase.paid_amount
            supplier.outstanding = max(Decimal('0'), supplier.total_purchases - supplier.total_paid)
            supplier.save(update_fields=['total_purchases', 'total_paid', 'outstanding', 'updated_at'])

            Transaction.objects.create(
                date=p_date,
                type='purchase',
                description=f'Purchase {purchase.purchase_number} from {supplier.name}',
                amount=purchase.total_amount,
                balance=supplier.outstanding,
                reference=purchase.purchase_number,
                supplier=supplier,
            )

        return JsonResponse({'success': True, 'data': purchase_to_dict(purchase)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def purchase_detail(request, pk):
    """Retrieve, update, or delete a purchase by ID."""
    purchase = Purchase.objects.select_related('supplier').prefetch_related('items__product').filter(pk=pk).first()
    if not purchase:
        return not_found('Purchase')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': purchase_to_dict(purchase)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        if 'paid_amount' in data:
            purchase.paid_amount = to_decimal(data['paid_amount'], purchase.paid_amount)
        if 'total_amount' in data:
            purchase.total_amount = to_decimal(data['total_amount'], purchase.total_amount)
        if 'notes' in data:
            purchase.notes = str(data['notes'] or '')
        if 'purchase_date' in data:
            purchase.purchase_date = parse_date_val(data['purchase_date'], purchase.purchase_date)

        purchase.outstanding_amount = max(Decimal('0'), purchase.total_amount - purchase.paid_amount)
        if 'payment_status' in data:
            purchase.payment_status = str(data['payment_status'])
        elif purchase.outstanding_amount == 0 and purchase.total_amount > 0:
            purchase.payment_status = 'paid'
        elif purchase.paid_amount > 0:
            purchase.payment_status = 'partial'
        else:
            purchase.payment_status = 'pending'

        purchase.save()
        return JsonResponse({'success': True, 'data': purchase_to_dict(purchase)})

    if request.method == 'DELETE':
        purchase.delete()
        return JsonResponse({'success': True, 'message': 'Purchase deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
