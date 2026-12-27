from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_datetime_val, parse_json_body, serialize_value, to_decimal
from customers.models import Customer
from .models import Message


def message_to_dict(msg):
    return {
        'id': msg.id,
        'customer_id': msg.customer_id,
        'customer_name': msg.customer.name,
        'email': msg.email,
        'message_type': msg.message_type,
        'subject': msg.subject,
        'related_invoice': msg.related_invoice,
        'amount': serialize_value(msg.amount) if msg.amount is not None else None,
        'body': msg.body,
        'sent_date': serialize_value(msg.sent_date),
        'status': msg.status,
        'created_at': serialize_value(msg.created_at),
    }


@csrf_exempt
def message_list_create(request):
    """List or create customer reminder messages without serializers."""
    if request.method == 'GET':
        qs = Message.objects.select_related('customer').all()
        msg_type = request.GET.get('message_type', '').strip()
        if msg_type:
            qs = qs.filter(message_type__iexact=msg_type)
        return JsonResponse({'success': True, 'data': [message_to_dict(m) for m in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        customer_id = data.get('customer_id') or data.get('customer')
        customer = Customer.objects.filter(pk=customer_id).first()
        if not customer:
            return not_found('Customer')

        msg = Message.objects.create(
            customer=customer,
            email=str(data.get('email', customer.email or '')),
            message_type=str(data.get('message_type', 'WhatsApp')) or 'WhatsApp',
            subject=str(data.get('subject', '')),
            related_invoice=str(data.get('related_invoice', '')),
            amount=to_decimal(data['amount']) if data.get('amount') not in (None, '') else None,
            body=str(data.get('body', '')),
            sent_date=parse_datetime_val(data.get('sent_date'), timezone.now()),
            status=str(data.get('status', 'sent')) or 'sent',
        )
        return JsonResponse({'success': True, 'data': message_to_dict(msg)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def message_detail(request, pk):
    """Retrieve, update, or delete a message by ID."""
    msg = Message.objects.select_related('customer').filter(pk=pk).first()
    if not msg:
        return not_found('Message')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': message_to_dict(msg)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        for field in ['email', 'message_type', 'subject', 'related_invoice', 'body', 'status']:
            if field in data:
                setattr(msg, field, str(data[field] or ''))
        if 'amount' in data:
            msg.amount = to_decimal(data['amount']) if data['amount'] not in (None, '') else None

        msg.save()
        return JsonResponse({'success': True, 'data': message_to_dict(msg)})

    if request.method == 'DELETE':
        msg.delete()
        return JsonResponse({'success': True, 'message': 'Message deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
