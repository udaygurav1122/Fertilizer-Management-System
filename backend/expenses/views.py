from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt

from api_helpers import method_not_allowed, not_found, parse_date_val, parse_json_body, serialize_value, to_decimal
from .models import Expense


def expense_to_dict(expense):
    return {
        'id': expense.id,
        'expense_number': expense.expense_number,
        'category': expense.category,
        'amount': serialize_value(expense.amount),
        'date': serialize_value(expense.date),
        'payment_method': expense.payment_method,
        'description': expense.description,
        'created_at': serialize_value(expense.created_at),
        'updated_at': serialize_value(expense.updated_at),
    }


@csrf_exempt
def expense_list_create(request):
    """List or create shop expenses without serializers."""
    if request.method == 'GET':
        qs = Expense.objects.all()
        category = request.GET.get('category', '').strip()
        if category:
            qs = qs.filter(category__iexact=category)
        return JsonResponse({'success': True, 'data': [expense_to_dict(e) for e in qs]})

    if request.method == 'POST':
        data, err = parse_json_body(request)
        if err:
            return err

        expense_number = str(data.get('expense_number', '')).strip() or f"EXP-{Expense.objects.count() + 1:03d}"
        if Expense.objects.filter(expense_number=expense_number).exists():
            return JsonResponse({'success': False, 'message': f'Expense {expense_number} already exists'}, status=400)

        expense = Expense.objects.create(
            expense_number=expense_number,
            category=str(data.get('category', 'Other')) or 'Other',
            amount=to_decimal(data.get('amount', 0)),
            date=parse_date_val(data.get('date'), timezone.localdate()),
            payment_method=str(data.get('payment_method', 'Cash')) or 'Cash',
            description=str(data.get('description', '')),
        )
        return JsonResponse({'success': True, 'data': expense_to_dict(expense)}, status=201)

    return method_not_allowed(['GET', 'POST'])


@csrf_exempt
def expense_detail(request, pk):
    """Retrieve, update, or delete an expense by ID."""
    expense = Expense.objects.filter(pk=pk).first()
    if not expense:
        return not_found('Expense')

    if request.method == 'GET':
        return JsonResponse({'success': True, 'data': expense_to_dict(expense)})

    if request.method in ('PUT', 'PATCH'):
        data, err = parse_json_body(request)
        if err:
            return err

        for field in ['expense_number', 'category', 'payment_method', 'description']:
            if field in data:
                setattr(expense, field, str(data[field] or ''))
        if 'amount' in data:
            expense.amount = to_decimal(data['amount'])
        if 'date' in data:
            expense.date = parse_date_val(data['date'], expense.date)

        expense.save()
        return JsonResponse({'success': True, 'data': expense_to_dict(expense)})

    if request.method == 'DELETE':
        expense.delete()
        return JsonResponse({'success': True, 'message': 'Expense deleted'})

    return method_not_allowed(['GET', 'PUT', 'PATCH', 'DELETE'])
