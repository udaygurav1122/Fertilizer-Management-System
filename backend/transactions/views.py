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
)
from customers.models import Customer
from suppliers.models import Supplier
from .models import Transaction


def transaction_to_dict(tx):
    return {
        'id': tx.id,
        'date': format_date_ddmmyyyy(tx.date),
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


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def transaction_list_create(request):
    try:
        if request.method == 'GET':
            queryset = (
                Transaction.objects.annotate(date_str=Cast('date', CharField()))
                .select_related('customer', 'supplier')
                .all()
            )
            search = (request.GET.get('search') or '').strip()
            tx_type = (request.GET.get('type') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(description__icontains=search)
                    | Q(reference__icontains=search)
                    | Q(customer__name__icontains=search)
                    | Q(supplier__name__icontains=search)
                    | Q(date_str__icontains=search)
                )
            if tx_type and tx_type.lower() != 'all':
                queryset = queryset.filter(type=tx_type)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, transaction_to_dict)

        data = get_request_data(request)
        tx_type = str(data.get('type', '')).strip()
        if not tx_type:
            return error_response('Transaction type is required')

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
        return Response({'status': True, 'data': transaction_to_dict(tx)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def transaction_detail(request, pk):
    try:
        tx = Transaction.objects.select_related('customer', 'supplier').filter(pk=pk).first()
        if not tx:
            return not_found_response('Transaction')

        if request.method == 'GET':
            return Response({'status': True, 'data': transaction_to_dict(tx)}, status=status.HTTP_200_OK)

        tx.delete()
        return Response({'status': True, 'message': 'Transaction deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
