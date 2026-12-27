from decimal import Decimal
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_date_val, parse_json_body, serialize_value, to_decimal
from customers.models import Customer
from sales.models import Sale
from transactions.models import Transaction
from .models import Payment


def payment_to_dict(payment):
    return {
        'id': payment.id,
        'payment_id': payment.payment_id,
        'customer_id': payment.customer_id,
        'customer_name': payment.customer.name,
        'invoice_id': payment.invoice_id,
        'invoice_number': payment.invoice.invoice_number if payment.invoice else None,
        'payment_date': serialize_value(payment.payment_date),
        'amount': serialize_value(payment.amount),
        'payment_method': payment.payment_method,
        'transaction_ref': payment.transaction_ref,
        'notes': payment.notes,
        'created_at': serialize_value(payment.created_at),
        'updated_at': serialize_value(payment.updated_at),
    }


@csrf_exempt
def payment_list_create(request):
    """List or record customer payments without serializers."""
    if request.method == 'GET':
        qs = Payment.objects.select_related('customer', 'invoice').all()
        method = request.GET.get('payment_method', '').strip()
        if method:
            qs = qs.filter(payment_method__iexact=method)
        return JsonResponse({'success': True, 'data': [payment_to_dict(p) for p in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        customer_id = data.get('customer_id') or data.get('customer')
        customer = Customer.objects.filter(pk=customer_id).first()
        if not customer:
            return not_found('Customer')

        payment_id = str(data.get('payment_id', '')).strip() or f"PAY-{Payment.objects.count() + 1:03d}"
        if Payment.objects.filter(payment_id=payment_id).exists():
            return JsonResponse({'success': False, 'message': f'Payment {payment_id} already exists'}, status=400)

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

        return JsonResponse({'success': True, 'data': payment_to_dict(payment)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def payment_detail(request, pk):
    """Retrieve, update, or delete a payment by ID."""
    payment = Payment.objects.select_related('customer', 'invoice').filter(pk=pk).first()
    if not payment:
        return not_found('Payment')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': payment_to_dict(payment)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        for field in ['payment_method', 'transaction_ref', 'notes']:
            if field in data:
                setattr(payment, field, str(data[field] or ''))
        if 'amount' in data:
            payment.amount = to_decimal(data['amount'], payment.amount)
        if 'payment_date' in data:
            payment.payment_date = parse_date_val(data['payment_date'], payment.payment_date)

        payment.save()
        return JsonResponse({'success': True, 'data': payment_to_dict(payment)})

    if request.method == 'DELETE':
        payment.delete()
        return JsonResponse({'success': True, 'message': 'Payment deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
