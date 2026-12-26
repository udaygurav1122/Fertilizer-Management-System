from django.contrib import admin
from django.urls import path, include
from authentication.views import api_root

urlpatterns = [
    path('', api_root, name='root_status'),
    path('admin/', admin.site.urls),
    # JWT authentication endpoints (/api/login/ and /api/auth/login/)
    path('api/', include('authentication.urls')),
    path('api/auth/', include('authentication.urls')),
]

