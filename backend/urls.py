from django.contrib import admin
from django.urls import path, include
from authentication.views import api_root
from customers.views import customer_list_create, customer_detail
from expenses.views import expense_list_create, expense_detail
from inventory.views import inventory_list_create, inventory_detail
from master_data.views import master_data_list_create, master_data_detail
from messages_app.views import message_list_create, message_detail
from payments.views import payment_list_create, payment_detail
from products.views import product_list_create, product_detail
from purchases.views import purchase_list_create, purchase_detail
from sales.views import sale_list_create, sale_detail
from shop.views import shop_detail, dashboard_stats, ai_query
from suppliers.views import supplier_list_create, supplier_detail
from transactions.views import transaction_list_create, transaction_detail

urlpatterns = [
    path('', api_root, name='root_status'),
    path('admin/', admin.site.urls),

    # JWT authentication endpoints (/api/login/ and /api/auth/login/)
    path('api/', include('authentication.urls')),
    path('api/auth/', include('authentication.urls')),

    # Serializer-free function-based REST APIs
    path('api/shop/', shop_detail, name='shop_detail'),
    path('api/dashboard/stats/', dashboard_stats, name='dashboard_stats'),
    path('api/ai/query/', ai_query, name='ai_query'),

    path('api/products/', product_list_create, name='product_list_create'),
    path('api/products/<int:pk>/', product_detail, name='product_detail'),

    path('api/suppliers/', supplier_list_create, name='supplier_list_create'),
    path('api/suppliers/<int:pk>/', supplier_detail, name='supplier_detail'),

    path('api/customers/', customer_list_create, name='customer_list_create'),
    path('api/customers/<int:pk>/', customer_detail, name='customer_detail'),

    path('api/inventory/', inventory_list_create, name='inventory_list_create'),
    path('api/inventory/<int:pk>/', inventory_detail, name='inventory_detail'),

    path('api/purchases/', purchase_list_create, name='purchase_list_create'),
    path('api/purchases/<int:pk>/', purchase_detail, name='purchase_detail'),

    path('api/sales/', sale_list_create, name='sale_list_create'),
    path('api/sales/<int:pk>/', sale_detail, name='sale_detail'),

    path('api/payments/', payment_list_create, name='payment_list_create'),
    path('api/payments/<int:pk>/', payment_detail, name='payment_detail'),

    path('api/expenses/', expense_list_create, name='expense_list_create'),
    path('api/expenses/<int:pk>/', expense_detail, name='expense_detail'),

    path('api/transactions/', transaction_list_create, name='transaction_list_create'),
    path('api/transactions/<int:pk>/', transaction_detail, name='transaction_detail'),

    path('api/messages/', message_list_create, name='message_list_create'),
    path('api/messages/<int:pk>/', message_detail, name='message_detail'),

    path('api/master-data/', master_data_list_create, name='master_data_list_create'),
    path('api/master-data/<int:pk>/', master_data_detail, name='master_data_detail'),
]
