from django.db.models import CharField, Q
from django.db.models.functions import Cast
from django.utils import timezone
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
)
from .models import Expense


def expense_to_dict(expense):
    return {
        'id': expense.id,
        'expense_number': expense.expense_number,
        'category': expense.category,
        'amount': serialize_value(expense.amount),
        'date': format_date_ddmmyyyy(expense.date),
        'payment_method': expense.payment_method,
        'description': expense.description,
        'created_at': serialize_value(expense.created_at),
        'updated_at': serialize_value(expense.updated_at),
    }


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def expense_list_create(request):
    try:
        if request.method == 'GET':
            queryset = Expense.objects.annotate(date_str=Cast('date', CharField())).all()
            search = (request.GET.get('search') or '').strip()
            category = (request.GET.get('category') or '').strip()

            if search:
                queryset = queryset.filter(
                    Q(expense_number__icontains=search)
                    | Q(category__icontains=search)
                    | Q(description__icontains=search)
                    | Q(date_str__icontains=search)
                )
            if category and category.lower() != 'all':
                queryset = queryset.filter(category__iexact=category)

            queryset = queryset.order_by('-id')
            return paginated_response(request, queryset, expense_to_dict)

        data = get_request_data(request)
        expense_number = str(data.get('expense_number', '')).strip() or f"EXP-{Expense.objects.count() + 1:03d}"
        if Expense.objects.filter(expense_number=expense_number).exists():
            return error_response(f'Expense {expense_number} already exists')

        expense = Expense.objects.create(
            expense_number=expense_number,
            category=str(data.get('category', 'Other')) or 'Other',
            amount=to_decimal(data.get('amount', 0)),
            date=parse_date_val(data.get('date'), timezone.localdate()),
            payment_method=str(data.get('payment_method', 'Cash')) or 'Cash',
            description=str(data.get('description', '')),
        )
        return Response({'status': True, 'data': expense_to_dict(expense)}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return server_error_response(e)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def expense_detail(request, pk):
    try:
        expense = Expense.objects.filter(pk=pk).first()
        if not expense:
            return not_found_response('Expense')

        if request.method == 'GET':
            return Response({'status': True, 'data': expense_to_dict(expense)}, status=status.HTTP_200_OK)

        if request.method in ('PUT', 'PATCH'):
            data = get_request_data(request)
            for field in ['expense_number', 'category', 'payment_method', 'description']:
                if field in data:
                    setattr(expense, field, str(data[field] or ''))
            if 'amount' in data:
                expense.amount = to_decimal(data['amount'])
            if 'date' in data:
                expense.date = parse_date_val(data['date'], expense.date)

            expense.save()
            return Response({'status': True, 'data': expense_to_dict(expense)}, status=status.HTTP_200_OK)

        expense.delete()
        return Response({'status': True, 'message': 'Expense deleted'}, status=status.HTTP_200_OK)

    except Exception as e:
        return server_error_response(e)
