from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from api_helpers import (
    get_request_data,
    not_found_response,
    paginated_response,
    serialize_value,
    server_error_response,
    to_int,
)
from products.models import Product
from .models import InventoryItem


def inventory_to_dict(item):
    return {
        'id': item.id,
        'product_id': item.product_id,
        'product_name': item.product.name if item.product else None,
        'product_code': item.product.code if item.product else None,
        'category': item.product.category if item.product else None,
        'unit': item.product.unit if item.product else None,
        'available_stock': item.available_stock,
        'min_stock': item.min_stock,
        'status': item.status,
        'last_updated': serialize_value(item.last_updated),
    }


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def inventory_list_create(request):
    try:
        if request.method == 'GET':
            queryset = InventoryItem.objects.select_related('product').all()
            search = (request.GET.get('search') or '').strip()
            status_filter = (request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(product__name__icontains=search)
                    | Q(product__code__icontains=search)
                    | Q(product__category__icontains=search)
                )
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, inventory_to_dict)

        data = get_request_data(request)
        product_id = data.get('product_id') or data.get('product')
        product = Product.objects.filter(pk=product_id).first()
        if not product:
            return not_found_response('Product')

        item, created = InventoryItem.objects.get_or_create(product=product)
        if 'available_stock' in data:
            item.available_stock = to_int(data['available_stock'], item.available_stock)
            product.stock = item.available_stock
            product.save(update_fields=['stock', 'updated_at'])
        if 'min_stock' in data:
            item.min_stock = to_int(data['min_stock'], item.min_stock)

        item.update_status()
        item.save()
        return Response(
            {'status': True, 'data': inventory_to_dict(item)},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def inventory_detail(request, pk):
    try:
        item = InventoryItem.objects.select_related('product').filter(pk=pk).first()
        if not item:
            return not_found_response('InventoryItem')

        if request.method == 'GET':
            return Response({'status': True, 'data': inventory_to_dict(item)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            if 'available_stock' in data:
                item.available_stock = to_int(data['available_stock'], item.available_stock)
                item.product.stock = item.available_stock
                item.product.save(update_fields=['stock', 'updated_at'])
            if 'min_stock' in data:
                item.min_stock = to_int(data['min_stock'], item.min_stock)

            item.update_status()
            item.save()
            return Response({'status': True, 'data': inventory_to_dict(item)}, status=status.HTTP_200_OK)

        item.delete()
        return Response({'status': True, 'message': 'Inventory item deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
