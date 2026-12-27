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
        'supplier_name': purchase.supplier.name if purchase.supplier else None,
        'purchase_date': format_date_ddmmyyyy(purchase.purchase_date),
        'total_amount': serialize_value(purchase.total_amount),
        'paid_amount': serialize_value(purchase.paid_amount),
        'outstanding_amount': serialize_value(purchase.outstanding_amount),
        'payment_status': purchase.payment_status,
        'notes': purchase.notes,
        'items': [
            {
                'id': item.id,
                'product_id': item.product_id,
                'product_name': item.product.name if item.product else None,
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


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def purchase_list_create(request):
    try:
        if request.method == 'GET':
            queryset = (
                Purchase.objects.annotate(purchase_date_str=Cast('purchase_date', CharField()))
                .select_related('supplier')
                .prefetch_related('items__product')
                .all()
            )
            search = (request.GET.get('search') or '').strip()
            status_filter = (request.GET.get('payment_status') or request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(purchase_number__icontains=search)
                    | Q(supplier__name__icontains=search)
                    | Q(purchase_date_str__icontains=search)
                )
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(payment_status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, purchase_to_dict)

        data = get_request_data(request)
        supplier_id = data.get('supplier_id') or data.get('supplier')
        supplier = Supplier.objects.filter(pk=supplier_id).first()
        if not supplier:
            return not_found_response('Supplier')

        purchase_number = str(data.get('purchase_number', '')).strip() or f"PO-{Purchase.objects.count() + 1:03d}"
        if Purchase.objects.filter(purchase_number=purchase_number).exists():
            return error_response(f'Purchase {purchase_number} already exists')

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

        return Response({'status': True, 'data': purchase_to_dict(purchase)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def purchase_detail(request, pk):
    try:
        purchase = Purchase.objects.select_related('supplier').prefetch_related('items__product').filter(pk=pk).first()
        if not purchase:
            return not_found_response('Purchase')

        if request.method == 'GET':
            return Response({'status': True, 'data': purchase_to_dict(purchase)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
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
            return Response({'status': True, 'data': purchase_to_dict(purchase)}, status=status.HTTP_200_OK)

        purchase.delete()
        return Response({'status': True, 'message': 'Purchase deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
