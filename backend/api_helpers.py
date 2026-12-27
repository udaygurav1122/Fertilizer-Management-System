"""Shared serializer-free helpers for @api_view function-based Django REST APIs."""

import json
import traceback
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

from django.core.paginator import Paginator
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response


def get_request_data(request):
    """Extract dict payload from DRF request.data or raw JSON body."""
    if hasattr(request, 'data') and isinstance(request.data, dict):
        return request.data
    if not request.body:
        return {}
    try:
        parsed = json.loads(request.body.decode('utf-8'))
        return parsed if isinstance(parsed, dict) else {}
    except (ValueError, UnicodeDecodeError):
        return {}


def get_pagination_params(request, default_page_size=10):
    """Safely parse page and page_size query parameters."""
    try:
        page_number = int(request.GET.get('page', 1))
    except (ValueError, TypeError):
        page_number = 1

    try:
        page_size = int(request.GET.get('page_size', default_page_size))
    except (ValueError, TypeError):
        page_size = default_page_size

    return max(1, page_number), max(1, min(page_size, 200))


def paginated_response(request, queryset, serializer_fn, default_page_size=10):
    """Paginate a queryset and return the standard status/data/pagination Response."""
    page_number, page_size = get_pagination_params(request, default_page_size)
    paginator = Paginator(queryset, page_size)
    page_obj = paginator.get_page(page_number)
    data = [serializer_fn(obj) for obj in page_obj]

    return Response(
        {
            'status': True,
            'data': data,
            'pagination': {
                'current_page': page_obj.number,
                'total_pages': paginator.num_pages,
                'total_records': paginator.count,
                'page_size': page_size,
                'has_next': page_obj.has_next(),
                'has_previous': page_obj.has_previous(),
            },
        },
        status=status.HTTP_200_OK,
    )


def to_decimal(value, default='0'):
    """Safely convert a value to Decimal."""
    if value in (None, ''):
        return Decimal(str(default))
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        return Decimal(str(default))


def to_int(value, default=0):
    """Safely convert a value to int."""
    if value in (None, ''):
        return default
    try:
        return int(value)
    except (ValueError, TypeError):
        return default


def parse_date_val(value, default=None):
    """Parse YYYY-MM-DD or DD-MM-YYYY string into a date object."""
    if isinstance(value, date) and not isinstance(value, datetime):
        return value
    if not value:
        return default
    raw = str(value).strip()
    for fmt in ('%Y-%m-%d', '%d-%m-%Y', '%d/%m/%Y'):
        try:
            return datetime.strptime(raw[:10], fmt).date()
        except ValueError:
            continue
    return default


def parse_datetime_val(value, default=None):
    """Parse ISO datetime string into an aware datetime object."""
    if isinstance(value, datetime):
        return value if timezone.is_aware(value) else timezone.make_aware(value)
    if not value:
        return default or timezone.now()
    try:
        dt = datetime.fromisoformat(str(value).replace('Z', '+00:00'))
        return dt if timezone.is_aware(dt) else timezone.make_aware(dt)
    except ValueError:
        return default or timezone.now()


def format_date_ddmmyyyy(value):
    """Format a date/datetime as DD-MM-YYYY."""
    if not value:
        return None
    if isinstance(value, (datetime, date)):
        return value.strftime('%d-%m-%Y')
    return str(value)


def serialize_value(val):
    """Convert model field values into JSON-serializable primitives."""
    if isinstance(val, Decimal):
        return float(val)
    if isinstance(val, (datetime, date)):
        return val.isoformat()
    return val


def error_response(message, http_status=status.HTTP_400_BAD_REQUEST):
    """Return a standard error Response."""
    return Response({'status': False, 'message': message}, status=http_status)


def not_found_response(entity_name='Record'):
    """Return a standard 404 Response."""
    return Response({'status': False, 'message': f'{entity_name} not found'}, status=status.HTTP_404_NOT_FOUND)


def server_error_response(exc):
    """Log traceback and return a standard 500 Response."""
    print(traceback.format_exc())
    return Response({'status': False, 'message': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
