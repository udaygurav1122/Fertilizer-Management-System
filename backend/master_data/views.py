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
    to_int,
)
from .models import MasterDataEntry


def master_data_to_dict(entry):
    return {
        'id': entry.id,
        'section': entry.section,
        'value': entry.value,
        'is_active': entry.is_active,
        'sort_order': entry.sort_order,
        'created_at': serialize_value(entry.created_at),
        'updated_at': serialize_value(entry.updated_at),
    }


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def master_data_list_create(request):
    try:
        if request.method == 'GET':
            queryset = MasterDataEntry.objects.all()
            search = (request.GET.get('search') or '').strip()
            section = (request.GET.get('section') or '').strip()

            if search:
                queryset = queryset.filter(Q(value__icontains=search) | Q(section__icontains=search))
            if section and section.lower() != 'all':
                queryset = queryset.filter(section=section)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, master_data_to_dict, default_page_size=50)

        data = get_request_data(request)
        section = str(data.get('section', '')).strip()
        value = str(data.get('value', '')).strip()
        if not section or not value:
            return error_response('section and value are required')

        if MasterDataEntry.objects.filter(section=section, value=value).exists():
            return error_response(f'{value} already exists in {section}')

        entry = MasterDataEntry.objects.create(
            section=section,
            value=value,
            is_active=bool(data.get('is_active', True)),
            sort_order=to_int(data.get('sort_order', 0)),
        )
        return Response({'status': True, 'data': master_data_to_dict(entry)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def master_data_detail(request, pk):
    try:
        entry = MasterDataEntry.objects.filter(pk=pk).first()
        if not entry:
            return not_found_response('MasterDataEntry')

        if request.method == 'GET':
            return Response({'status': True, 'data': master_data_to_dict(entry)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            if 'section' in data:
                entry.section = str(data['section'] or '')
            if 'value' in data:
                entry.value = str(data['value'] or '')
            if 'is_active' in data:
                entry.is_active = bool(data['is_active'])
            if 'sort_order' in data:
                entry.sort_order = to_int(data['sort_order'], entry.sort_order)

            entry.save()
            return Response({'status': True, 'data': master_data_to_dict(entry)}, status=status.HTTP_200_OK)

        entry.delete()
        return Response({'status': True, 'message': 'Master data entry deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
