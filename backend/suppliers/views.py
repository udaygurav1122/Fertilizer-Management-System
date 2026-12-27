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


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def supplier_list_create(request):
    try:
        if request.method == 'GET':
            queryset = Supplier.objects.all()
            search = (request.GET.get('search') or '').strip()
            status_filter = (request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(name__icontains=search)
                    | Q(contact_person__icontains=search)
                    | Q(mobile__icontains=search)
                    | Q(gst_number__icontains=search)
                )
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, supplier_to_dict)

        data = get_request_data(request)
        name = str(data.get('name', '')).strip()
        if not name:
            return error_response('Supplier name is required')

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
        return Response({'status': True, 'data': supplier_to_dict(supplier)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def supplier_detail(request, pk):
    try:
        supplier = Supplier.objects.filter(pk=pk).first()
        if not supplier:
            return not_found_response('Supplier')

        if request.method == 'GET':
            return Response({'status': True, 'data': supplier_to_dict(supplier)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            for field in ['name', 'contact_person', 'mobile', 'email', 'address', 'gst_number', 'supplier_type', 'status']:
                if field in data:
                    setattr(supplier, field, str(data[field] or ''))

            for dec_field in ['total_purchases', 'total_paid', 'outstanding']:
                if dec_field in data:
                    setattr(supplier, dec_field, to_decimal(data[dec_field]))

            supplier.save()
            return Response({'status': True, 'data': supplier_to_dict(supplier)}, status=status.HTTP_200_OK)

        supplier.delete()
        return Response({'status': True, 'message': 'Supplier deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
