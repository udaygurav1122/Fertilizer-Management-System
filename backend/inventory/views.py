from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_json_body, serialize_value, to_int
from products.models import Product
from .models import InventoryItem


def inventory_to_dict(item):
    return {
        'id': item.id,
        'product_id': item.product_id,
        'product_name': item.product.name,
        'product_code': item.product.code,
        'category': item.product.category,
        'unit': item.product.unit,
        'available_stock': item.available_stock,
        'min_stock': item.min_stock,
        'status': item.status,
        'last_updated': serialize_value(item.last_updated),
    }


@csrf_exempt
def inventory_list_create(request):
    """List or create/update inventory items without serializers."""
    if request.method == 'GET':
        qs = InventoryItem.objects.select_related('product').all()
        status_val = request.GET.get('status', '').strip()
        if status_val:
            qs = qs.filter(status=status_val)
        return JsonResponse({'success': True, 'data': [inventory_to_dict(i) for i in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        product_id = data.get('product_id') or data.get('product')
        product = Product.objects.filter(pk=product_id).first()
        if not product:
            return not_found('Product')

        item, created = InventoryItem.objects.get_or_create(product=product)
        if 'available_stock' in data:
            item.available_stock = to_int(data['available_stock'], item.available_stock)
            product.stock = item.available_stock
            product.save(update_fields=['stock', 'updated_at'])
        if 'min_stock' in data:
            item.min_stock = to_int(data['min_stock'], item.min_stock)
        item.update_status()
        item.save()

        return JsonResponse({'success': True, 'data': inventory_to_dict(item)}, status=201 if created else 200)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def inventory_detail(request, pk):
    """Retrieve, update, or delete an inventory item by ID."""
    item = InventoryItem.objects.select_related('product').filter(pk=pk).first()
    if not item:
        return not_found('InventoryItem')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': inventory_to_dict(item)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        if 'available_stock' in data:
            item.available_stock = to_int(data['available_stock'], item.available_stock)
            item.product.stock = item.available_stock
            item.product.save(update_fields=['stock', 'updated_at'])
        if 'min_stock' in data:
            item.min_stock = to_int(data['min_stock'], item.min_stock)

        item.update_status()
        item.save()
        return JsonResponse({'success': True, 'data': inventory_to_dict(item)})

    if request.method == 'DELETE':
        item.delete()
        return JsonResponse({'success': True, 'message': 'Inventory item deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
