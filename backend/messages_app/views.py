from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from api_helpers import (
    get_request_data,
    not_found_response,
    paginated_response,
    parse_datetime_val,
    serialize_value,
    server_error_response,
    to_decimal,
)
from customers.models import Customer
from .models import Message


def message_to_dict(msg):
    return {
        'id': msg.id,
        'customer_id': msg.customer_id,
        'customer_name': msg.customer.name if msg.customer else None,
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


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def message_list_create(request):
    try:
        if request.method == 'GET':
            queryset = Message.objects.select_related('customer').all()
            search = (request.GET.get('search') or '').strip()
            msg_type = (request.GET.get('message_type') or '').strip()
            status_filter = (request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(customer__name__icontains=search)
                    | Q(subject__icontains=search)
                    | Q(related_invoice__icontains=search)
                    | Q(body__icontains=search)
                )
            if msg_type and msg_type.lower() != 'all':
                queryset = queryset.filter(message_type__iexact=msg_type)
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, message_to_dict)

        data = get_request_data(request)
        customer_id = data.get('customer_id') or data.get('customer')
        customer = Customer.objects.filter(pk=customer_id).first()
        if not customer:
            return not_found_response('Customer')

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
        return Response({'status': True, 'data': message_to_dict(msg)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def message_detail(request, pk):
    try:
        msg = Message.objects.select_related('customer').filter(pk=pk).first()
        if not msg:
            return not_found_response('Message')

        if request.method == 'GET':
            return Response({'status': True, 'data': message_to_dict(msg)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            for field in ['email', 'message_type', 'subject', 'related_invoice', 'body', 'status']:
                if field in data:
                    setattr(msg, field, str(data[field] or ''))
            if 'amount' in data:
                msg.amount = to_decimal(data['amount']) if data['amount'] not in (None, '') else None

            msg.save()
            return Response({'status': True, 'data': message_to_dict(msg)}, status=status.HTTP_200_OK)

        msg.delete()
        return Response({'status': True, 'message': 'Message deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
