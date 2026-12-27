from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_date_val, parse_json_body, serialize_value, to_decimal
from customers.models import Customer
from suppliers.models import Supplier
from .models import Transaction


def transaction_to_dict(tx):
    return {
        'id': tx.id,
        'date': serialize_value(tx.date),
        'type': tx.type,
        'description': tx.description,
        'amount': serialize_value(tx.amount),
        'balance': serialize_value(tx.balance),
        'reference': tx.reference,
        'customer_id': tx.customer_id,
        'customer_name': tx.customer.name if tx.customer else None,
        'supplier_id': tx.supplier_id,
        'supplier_name': tx.supplier.name if tx.supplier else None,
        'created_at': serialize_value(tx.created_at),
    }


@csrf_exempt
def transaction_list_create(request):
    """List or create ledger transactions without serializers."""
    if request.method == 'GET':
        qs = Transaction.objects.select_related('customer', 'supplier').all()
        tx_type = request.GET.get('type', '').strip()
        if tx_type:
            qs = qs.filter(type=tx_type)
        return JsonResponse({'success': True, 'data': [transaction_to_dict(t) for t in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        tx_type = str(data.get('type', '')).strip()
        if not tx_type:
            return JsonResponse({'success': False, 'message': 'Transaction type is required'}, status=400)

        customer = Customer.objects.filter(pk=data.get('customer_id')).first() if data.get('customer_id') else None
        supplier = Supplier.objects.filter(pk=data.get('supplier_id')).first() if data.get('supplier_id') else None

        tx = Transaction.objects.create(
            date=parse_date_val(data.get('date'), timezone.localdate()),
            type=tx_type,
            description=str(data.get('description', '')),
            amount=to_decimal(data.get('amount', 0)),
            balance=to_decimal(data.get('balance', 0)),
            reference=str(data.get('reference', '')),
            customer=customer,
            supplier=supplier,
        )
        return JsonResponse({'success': True, 'data': transaction_to_dict(tx)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def transaction_detail(request, pk):
    """Retrieve or delete a transaction by ID."""
    tx = Transaction.objects.select_related('customer', 'supplier').filter(pk=pk).first()
    if not tx:
        return not_found('Transaction')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': transaction_to_dict(tx)})

    if request.method == 'DELETE':
        tx.delete()
        return JsonResponse({'success': True, 'message': 'Transaction deleted'})

    return method_not_allowed(['GET', 'DELETE'])
