"""Shared serializer-free helpers for function-based Django JSON APIs."""

import json
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from django.http import JsonResponse
from django.utils import timezone


def parse_json_body(request):
    """Parse JSON request body into a dict, or return (None, error_response)."""
    if not request.body:
        return {}, None
    try:
        data = json.loads(request.body.decode('utf-8'))
        if not isinstance(data, dict):
            return None, JsonResponse(
                {'success': False, 'message': 'JSON body must be an object'},
                status=400,
            )
        return data, None
    except (ValueError, UnicodeDecodeError):
        return None, JsonResponse(
            {'success': False, 'message': 'Invalid JSON payload'},
            status=400,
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
    """Parse YYYY-MM-DD string into a date object."""
    if isinstance(value, date) and not isinstance(value, datetime):
        return value
    if not value:
        return default
    try:
        return date.fromisoformat(str(value)[:10])
    except ValueError:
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


def serialize_value(val):
    """Convert model field values into JSON-serializable primitives."""
    if isinstance(val, Decimal):
        return float(val)
    if isinstance(val, (datetime, date)):
        return val.isoformat()
    return val


def method_not_allowed(allowed):
    """Return a standard 405 JSON response."""
    return JsonResponse(
        {'success': False, 'message': f'Method not allowed. Use: {", ".join(allowed)}'},
        status=405,
    )


def not_found(entity_name='Record'):
    """Return a standard 404 JSON response."""
    return JsonResponse({'success': False, 'message': f'{entity_name} not found'}, status=404)
