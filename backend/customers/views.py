from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_json_body, serialize_value, to_decimal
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


@csrf_exempt
def customer_list_create(request):
    """List or create customers without serializers."""
    if request.method == 'GET':
        qs = Customer.objects.all()
        search = request.GET.get('search', '').strip()
        status_val = request.GET.get('status', '').strip()

        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(customer_id__icontains=search)
                | Q(mobile__icontains=search)
                | Q(village__icontains=search)
            )
        if status_val:
            qs = qs.filter(status=status_val)

        return JsonResponse({'success': True, 'data': [customer_to_dict(c) for c in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        name = str(data.get('name', '')).strip()
        if not name:
            return JsonResponse({'success': False, 'message': 'Customer name is required'}, status=400)

        customer_id = str(data.get('customer_id', '')).strip()
        if not customer_id:
            customer_id = f"CUS-{Customer.objects.count() + 1:03d}"

        if Customer.objects.filter(customer_id=customer_id).exists():
            return JsonResponse({'success': False, 'message': f'Customer ID {customer_id} already exists'}, status=400)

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
        return JsonResponse({'success': True, 'data': customer_to_dict(customer)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def customer_detail(request, pk):
    """Retrieve, update, or delete a customer by ID."""
    customer = Customer.objects.filter(pk=pk).first()
    if not customer:
        return not_found('Customer')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': customer_to_dict(customer)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        for field in ['customer_id', 'name', 'mobile', 'email', 'address', 'village', 'taluk', 'district', 'customer_type', 'status']:
            if field in data:
                setattr(customer, field, str(data[field] or ''))

        for dec_field in ['credit_limit', 'total_purchases', 'total_paid', 'outstanding', 'overdue']:
            if dec_field in data:
                setattr(customer, dec_field, to_decimal(data[dec_field]))

        customer.save()
        return JsonResponse({'success': True, 'data': customer_to_dict(customer)})

    if request.method == 'DELETE':
        customer.delete()
        return JsonResponse({'success': True, 'message': 'Customer deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
