from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_json_body, serialize_value, to_int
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


@csrf_exempt
def master_data_list_create(request):
    """List or create master data lookup entries without serializers."""
    if request.method == 'GET':
        qs = MasterDataEntry.objects.all()
        section = request.GET.get('section', '').strip()
        if section:
            qs = qs.filter(section=section)
        return JsonResponse({'success': True, 'data': [master_data_to_dict(e) for e in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        section = str(data.get('section', '')).strip()
        value = str(data.get('value', '')).strip()
        if not section or not value:
            return JsonResponse({'success': False, 'message': 'section and value are required'}, status=400)

        if MasterDataEntry.objects.filter(section=section, value=value).exists():
            return JsonResponse({'success': False, 'message': f'{value} already exists in {section}'}, status=400)

        entry = MasterDataEntry.objects.create(
            section=section,
            value=value,
            is_active=bool(data.get('is_active', True)),
            sort_order=to_int(data.get('sort_order', 0)),
        )
        return JsonResponse({'success': True, 'data': master_data_to_dict(entry)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def master_data_detail(request, pk):
    """Retrieve, update, or delete a master data entry by ID."""
    entry = MasterDataEntry.objects.filter(pk=pk).first()
    if not entry:
        return not_found('MasterDataEntry')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': master_data_to_dict(entry)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        if 'section' in data:
            entry.section = str(data['section'] or '')
        if 'value' in data:
            entry.value = str(data['value'] or '')
        if 'is_active' in data:
            entry.is_active = bool(data['is_active'])
        if 'sort_order' in data:
            entry.sort_order = to_int(data['sort_order'], entry.sort_order)

        entry.save()
        return JsonResponse({'success': True, 'data': master_data_to_dict(entry)})

    if request.method == 'DELETE':
        entry.delete()
        return JsonResponse({'success': True, 'message': 'Master data entry deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
