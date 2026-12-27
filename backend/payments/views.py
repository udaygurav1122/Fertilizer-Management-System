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
)
from customers.models import Customer
from sales.models import Sale
from transactions.models import Transaction
from .models import Payment


def payment_to_dict(payment):
    return {
        'id': payment.id,
        'payment_id': payment.payment_id,
        'customer_id': payment.customer_id,
        'customer_name': payment.customer.name if payment.customer else None,
        'invoice_id': payment.invoice_id,
        'invoice_number': payment.invoice.invoice_number if payment.invoice else None,
        'payment_date': format_date_ddmmyyyy(payment.payment_date),
        'amount': serialize_value(payment.amount),
        'payment_method': payment.payment_method,
        'transaction_ref': payment.transaction_ref,
        'notes': payment.notes,
        'created_at': serialize_value(payment.created_at),
        'updated_at': serialize_value(payment.updated_at),
    }


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def payment_list_create(request):
    try:
        if request.method == 'GET':
            queryset = (
                Payment.objects.annotate(payment_date_str=Cast('payment_date', CharField()))
                .select_related('customer', 'invoice')
                .all()
            )
            search = (request.GET.get('search') or '').strip()
            method = (request.GET.get('payment_method') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(payment_id__icontains=search)
                    | Q(customer__name__icontains=search)
                    | Q(transaction_ref__icontains=search)
                    | Q(payment_date_str__icontains=search)
                )
            if method and method.lower() != 'all':
                queryset = queryset.filter(payment_method__iexact=method)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, payment_to_dict)

        data = get_request_data(request)
        customer_id = data.get('customer_id') or data.get('customer')
        customer = Customer.objects.filter(pk=customer_id).first()
        if not customer:
            return not_found_response('Customer')

        payment_id = str(data.get('payment_id', '')).strip() or f"PAY-{Payment.objects.count() + 1:03d}"
        if Payment.objects.filter(payment_id=payment_id).exists():
            return error_response(f'Payment {payment_id} already exists')

        invoice = None
        invoice_id = data.get('invoice_id') or data.get('invoice')
        if invoice_id:
            invoice = Sale.objects.filter(pk=invoice_id).first()

        amount = to_decimal(data.get('amount', 0))
        p_date = parse_date_val(data.get('payment_date'), timezone.localdate())

        with transaction.atomic():
            payment = Payment.objects.create(
                payment_id=payment_id,
                customer=customer,
                invoice=invoice,
                payment_date=p_date,
                amount=amount,
                payment_method=str(data.get('payment_method', 'Cash')) or 'Cash',
                transaction_ref=str(data.get('transaction_ref', '')),
                notes=str(data.get('notes', '')),
            )

            customer.total_paid += amount
            customer.outstanding = max(Decimal('0'), customer.outstanding - amount)
            customer.overdue = max(Decimal('0'), customer.overdue - amount)
            customer.save(update_fields=['total_paid', 'outstanding', 'overdue', 'updated_at'])

            if invoice:
                invoice.paid_amount += amount
                invoice.outstanding_amount = max(Decimal('0'), invoice.total_amount - invoice.paid_amount)
                invoice.payment_status = 'paid' if invoice.outstanding_amount == 0 else 'partial'
                invoice.save(update_fields=['paid_amount', 'outstanding_amount', 'payment_status', 'updated_at'])

            Transaction.objects.create(
                date=p_date,
                type='payment_received',
                description=f'Payment {payment.payment_id} from {customer.name}',
                amount=amount,
                balance=customer.outstanding,
                reference=payment.payment_id,
                customer=customer,
            )

        return Response({'status': True, 'data': payment_to_dict(payment)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def payment_detail(request, pk):
    try:
        payment = Payment.objects.select_related('customer', 'invoice').filter(pk=pk).first()
        if not payment:
            return not_found_response('Payment')

        if request.method == 'GET':
            return Response({'status': True, 'data': payment_to_dict(payment)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            for field in ['payment_method', 'transaction_ref', 'notes']:
                if field in data:
                    setattr(payment, field, str(data[field] or ''))
            if 'amount' in data:
                payment.amount = to_decimal(data['amount'], payment.amount)
            if 'payment_date' in data:
                payment.payment_date = parse_date_val(data['payment_date'], payment.payment_date)

            payment.save()
            return Response({'status': True, 'data': payment_to_dict(payment)}, status=status.HTTP_200_OK)

        payment.delete()
        return Response({'status': True, 'message': 'Payment deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
