from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_date_val, parse_json_body, serialize_value, to_decimal, to_int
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
        'mfg_date': serialize_value(product.mfg_date),
        'exp_date': serialize_value(product.exp_date),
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


@csrf_exempt
def product_list_create(request):
    """List or create fertilizer products without serializers."""
    if request.method == 'GET':
        qs = Product.objects.all()
        search = request.GET.get('search', '').strip()
        category = request.GET.get('category', '').strip()
        status_val = request.GET.get('status', '').strip()

        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(code__icontains=search) | Q(brand__icontains=search))
        if category:
            qs = qs.filter(category__iexact=category)
        if status_val:
            qs = qs.filter(status=status_val)

        return JsonResponse({'success': True, 'data': [product_to_dict(p) for p in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        name = str(data.get('name', '')).strip()
        code = str(data.get('code', '')).strip()
        if not name or not code:
            return JsonResponse({'success': False, 'message': 'name and code are required'}, status=400)

        if Product.objects.filter(code=code).exists():
            return JsonResponse({'success': False, 'message': f'Product code {code} already exists'}, status=400)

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
        return JsonResponse({'success': True, 'data': product_to_dict(product)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def product_detail(request, pk):
    """Retrieve, update, or delete a product by ID."""
    product = Product.objects.filter(pk=pk).first()
    if not product:
        return not_found('Product')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': product_to_dict(product)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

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
        return JsonResponse({'success': True, 'data': product_to_dict(product)})

    if request.method == 'DELETE':
        product.delete()
        return JsonResponse({'success': True, 'message': 'Product deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
