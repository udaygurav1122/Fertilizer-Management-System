from django.urls import path
from . import views

urlpatterns = [
    path('', views.api_root, name='api_auth_root'),
    # JWT Authentication (UserLoginView + user_logout)
    path('login/', views.UserLoginView.as_view(), name='user_login'),
    path('logout/', views.user_logout, name='user_logout'),
    path('password-reset/', views.force_password_reset, name='force_password_reset'),

    # DRF Token Authentication
    path('token-login/', views.CustomAuthToken.as_view(), name='token_login'),
    path('token-logout/', views.token_logout, name='token_logout'),
]

