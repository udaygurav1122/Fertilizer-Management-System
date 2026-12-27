from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from api_helpers import (
    error_response,
    get_request_data,
    not_found_response,
    paginated_response,
    serialize_value,
    server_error_response,
    to_decimal,
)
from .models import Customer


def customer_to_dict(customer):
    return {
        'id': customer.id,
        'customer_id': customer.customer_id,
        'name': customer.name,
        'mobile': customer.mobile,
        'email': customer.email,
        'address': customer.address,
        'village': customer.village,
        'taluk': customer.taluk,
        'district': customer.district,
        'customer_type': customer.customer_type,
        'credit_limit': serialize_value(customer.credit_limit),
        'status': customer.status,
        'total_purchases': serialize_value(customer.total_purchases),
        'total_paid': serialize_value(customer.total_paid),
        'outstanding': serialize_value(customer.outstanding),
        'overdue': serialize_value(customer.overdue),
        'created_at': serialize_value(customer.created_at),
        'updated_at': serialize_value(customer.updated_at),
    }


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def customer_list_create(request):
    try:
        if request.method == 'GET':
            queryset = Customer.objects.all()
            search = (request.GET.get('search') or '').strip()
            status_filter = (request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(name__icontains=search)
                    | Q(customer_id__icontains=search)
                    | Q(mobile__icontains=search)
                    | Q(village__icontains=search)
                    | Q(taluk__icontains=search)
                    | Q(district__icontains=search)
                )
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, customer_to_dict)

        data = get_request_data(request)
        name = str(data.get('name', '')).strip()
        if not name:
            return error_response('Customer name is required')

        customer_id = str(data.get('customer_id', '')).strip()
        if not customer_id:
            customer_id = f"CUS-{Customer.objects.count() + 1:03d}"

        if Customer.objects.filter(customer_id=customer_id).exists():
            return error_response(f'Customer ID {customer_id} already exists')

        customer = Customer.objects.create(
            customer_id=customer_id,
            name=name,
            mobile=str(data.get('mobile', '')),
            email=str(data.get('email', '')),
            address=str(data.get('address', '')),
            village=str(data.get('village', '')),
            taluk=str(data.get('taluk', '')),
            district=str(data.get('district', '')),
            customer_type=str(data.get('customer_type', 'Regular')) or 'Regular',
            credit_limit=to_decimal(data.get('credit_limit', 0)),
            status=str(data.get('status', 'active')) or 'active',
            total_purchases=to_decimal(data.get('total_purchases', 0)),
            total_paid=to_decimal(data.get('total_paid', 0)),
            outstanding=to_decimal(data.get('outstanding', 0)),
            overdue=to_decimal(data.get('overdue', 0)),
        )
        return Response({'status': True, 'data': customer_to_dict(customer)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def customer_detail(request, pk):
    try:
        customer = Customer.objects.filter(pk=pk).first()
        if not customer:
            return not_found_response('Customer')

        if request.method == 'GET':
            return Response({'status': True, 'data': customer_to_dict(customer)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            for field in ['customer_id', 'name', 'mobile', 'email', 'address', 'village', 'taluk', 'district', 'customer_type', 'status']:
                if field in data:
                    setattr(customer, field, str(data[field] or ''))

            for dec_field in ['credit_limit', 'total_purchases', 'total_paid', 'outstanding', 'overdue']:
                if dec_field in data:
                    setattr(customer, dec_field, to_decimal(data[dec_field]))

            customer.save()
            return Response({'status': True, 'data': customer_to_dict(customer)}, status=status.HTTP_200_OK)

        customer.delete()
        return Response({'status': True, 'message': 'Customer deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
