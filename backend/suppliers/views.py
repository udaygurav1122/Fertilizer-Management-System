from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_json_body, serialize_value, to_decimal
from .models import Supplier


def supplier_to_dict(supplier):
    return {
        'id': supplier.id,
        'name': supplier.name,
        'contact_person': supplier.contact_person,
        'mobile': supplier.mobile,
        'email': supplier.email,
        'address': supplier.address,
        'gst_number': supplier.gst_number,
        'supplier_type': supplier.supplier_type,
        'status': supplier.status,
        'total_purchases': serialize_value(supplier.total_purchases),
        'total_paid': serialize_value(supplier.total_paid),
        'outstanding': serialize_value(supplier.outstanding),
        'created_at': serialize_value(supplier.created_at),
        'updated_at': serialize_value(supplier.updated_at),
    }


@csrf_exempt
def supplier_list_create(request):
    """List or create suppliers without serializers."""
    if request.method == 'GET':
        qs = Supplier.objects.all()
        search = request.GET.get('search', '').strip()
        status_val = request.GET.get('status', '').strip()

        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(contact_person__icontains=search) | Q(mobile__icontains=search))
        if status_val:
            qs = qs.filter(status=status_val)

        return JsonResponse({'success': True, 'data': [supplier_to_dict(s) for s in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        name = str(data.get('name', '')).strip()
        if not name:
            return JsonResponse({'success': False, 'message': 'Supplier name is required'}, status=400)

        supplier = Supplier.objects.create(
            name=name,
            contact_person=str(data.get('contact_person', '')),
            mobile=str(data.get('mobile', '')),
            email=str(data.get('email', '')),
            address=str(data.get('address', '')),
            gst_number=str(data.get('gst_number', '')),
            supplier_type=str(data.get('supplier_type', 'Distributor')) or 'Distributor',
            status=str(data.get('status', 'active')) or 'active',
            total_purchases=to_decimal(data.get('total_purchases', 0)),
            total_paid=to_decimal(data.get('total_paid', 0)),
            outstanding=to_decimal(data.get('outstanding', 0)),
        )
        return JsonResponse({'success': True, 'data': supplier_to_dict(supplier)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def supplier_detail(request, pk):
    """Retrieve, update, or delete a supplier by ID."""
    supplier = Supplier.objects.filter(pk=pk).first()
    if not supplier:
        return not_found('Supplier')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': supplier_to_dict(supplier)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        for field in ['name', 'contact_person', 'mobile', 'email', 'address', 'gst_number', 'supplier_type', 'status']:
            if field in data:
                setattr(supplier, field, str(data[field] or ''))

        for dec_field in ['total_purchases', 'total_paid', 'outstanding']:
            if dec_field in data:
                setattr(supplier, dec_field, to_decimal(data[dec_field]))

        supplier.save()
        return JsonResponse({'success': True, 'data': supplier_to_dict(supplier)})

    if request.method == 'DELETE':
        supplier.delete()
        return JsonResponse({'success': True, 'message': 'Supplier deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
