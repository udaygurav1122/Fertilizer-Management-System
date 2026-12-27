from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from api_helpers import (
    error_response,
    format_date_ddmmyyyy,
    get_request_data,
    not_found_response,
    paginated_response,
    parse_date_val,
    serialize_value,
    server_error_response,
    to_decimal,
    to_int,
)
from inventory.models import InventoryItem
from .models import Product


def product_to_dict(product):
    return {
        'id': product.id,
        'name': product.name,
        'code': product.code,
        'category': product.category,
        'fertilizer_type': product.fertilizer_type,
        'brand': product.brand,
        'grade': product.grade,
        'unit': product.unit,
        'purchase_price': serialize_value(product.purchase_price),
        'selling_price': serialize_value(product.selling_price),
        'gst_rate': serialize_value(product.gst_rate),
        'min_stock_level': product.min_stock_level,
        'stock': product.stock,
        'batch_number': product.batch_number,
        'mfg_date': format_date_ddmmyyyy(product.mfg_date),
        'exp_date': format_date_ddmmyyyy(product.exp_date),
        'status': product.status,
        'created_at': serialize_value(product.created_at),
        'updated_at': serialize_value(product.updated_at),
    }


def _sync_inventory(product):
    inv, _ = InventoryItem.objects.get_or_create(
        product=product,
        defaults={'available_stock': product.stock, 'min_stock': product.min_stock_level},
    )
    inv.available_stock = product.stock
    inv.min_stock = product.min_stock_level
    inv.update_status()
    inv.save()


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def product_list_create(request):
    try:
        if request.method == 'GET':
            queryset = Product.objects.all()
            search = (request.GET.get('search') or '').strip()
            category = (request.GET.get('category') or '').strip()
            status_filter = (request.GET.get('status') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(name__icontains=search)
                    | Q(code__icontains=search)
                    | Q(brand__icontains=search)
                    | Q(batch_number__icontains=search)
                )
            if category and category.lower() != 'all':
                queryset = queryset.filter(category__iexact=category)
            if status_filter and status_filter.lower() != 'all':
                queryset = queryset.filter(status=status_filter)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, product_to_dict)

        data = get_request_data(request)
        name = str(data.get('name', '')).strip()
        code = str(data.get('code', '')).strip()
        if not name or not code:
            return error_response('name and code are required')

        if Product.objects.filter(code=code).exists():
            return error_response(f'Product code {code} already exists')

        product = Product.objects.create(
            name=name,
            code=code,
            category=str(data.get('category', '')),
            fertilizer_type=str(data.get('fertilizer_type', '')),
            brand=str(data.get('brand', '')),
            grade=str(data.get('grade', '')),
            unit=str(data.get('unit', '')),
            purchase_price=to_decimal(data.get('purchase_price', 0)),
            selling_price=to_decimal(data.get('selling_price', 0)),
            gst_rate=to_decimal(data.get('gst_rate', 0)),
            min_stock_level=to_int(data.get('min_stock_level', 0)),
            stock=to_int(data.get('stock', 0)),
            batch_number=str(data.get('batch_number', '')),
            mfg_date=parse_date_val(data.get('mfg_date')),
            exp_date=parse_date_val(data.get('exp_date')),
            status=str(data.get('status', 'active')) or 'active',
        )
        _sync_inventory(product)
        return Response({'status': True, 'data': product_to_dict(product)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def product_detail(request, pk):
    try:
        product = Product.objects.filter(pk=pk).first()
        if not product:
            return not_found_response('Product')

        if request.method == 'GET':
            return Response({'status': True, 'data': product_to_dict(product)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            for field in ['name', 'code', 'category', 'fertilizer_type', 'brand', 'grade', 'unit', 'batch_number', 'status']:
                if field in data:
                    setattr(product, field, str(data[field] or ''))

            for dec_field in ['purchase_price', 'selling_price', 'gst_rate']:
                if dec_field in data:
                    setattr(product, dec_field, to_decimal(data[dec_field]))

            if 'min_stock_level' in data:
                product.min_stock_level = to_int(data['min_stock_level'], product.min_stock_level)
            if 'stock' in data:
                product.stock = to_int(data['stock'], product.stock)
            if 'mfg_date' in data:
                product.mfg_date = parse_date_val(data['mfg_date'])
            if 'exp_date' in data:
                product.exp_date = parse_date_val(data['exp_date'])

            product.save()
            _sync_inventory(product)
            return Response({'status': True, 'data': product_to_dict(product)}, status=status.HTTP_200_OK)

        product.delete()
        return Response({'status': True, 'message': 'Product deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
