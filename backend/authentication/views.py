import json
import os
from django.shortcuts import render
from django.http import FileResponse
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Count

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken, TokenError
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token

from .models import UserProfile


class UserLoginView(APIView):
    """Class-based view to handle user login and generate JWT tokens."""
    permission_classes = [AllowAny]  # Allow unauthenticated access for login
    
    def post(self, request, *args, **kwargs):
        try:
            if hasattr(request, 'data') and isinstance(request.data, dict) and request.data:
                data = request.data
            else:
                data = json.loads(request.body)

            username = str(data.get('username', '')).strip().lower()
            password = data.get('password')

            if not username or not password:
                return Response(
                    {'success': False, 'message': 'Username and password are required'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Ensure default admin user exists
            if username == 'admin' and password == 'admin123':
                if not User.objects.filter(username='admin').exists():
                    u = User.objects.create_superuser('admin', 'admin@fertilizerpro.com', 'admin123')
                    u.first_name = 'System'
                    u.last_name = 'Administrator'
                    u.save()
                    UserProfile.objects.get_or_create(user=u, defaults={'role': 'Administrator'})

            # Authenticate user
            print(f"Attempting login for username: {username}")
            if User.objects.filter(username=username).exists():
                print(f"User {username} found in database.")

                existing_user = User.objects.filter(username=username).first()
                if existing_user and not existing_user.is_active:
                    return Response(
                        {
                            'success': False,
                            'message': 'Your account has been deactivated. Please contact the administration.'
                        },
                        status=status.HTTP_403_FORBIDDEN
                    )

                user = authenticate(username=username, password=password)
        
                if user is not None:
                    # Generate JWT tokens
                    refresh = RefreshToken.for_user(user)

                    # Get user roles from both Django groups and custom role assignments
                    group_roles = list(user.groups.values_list("name", flat=True))

                    profile_role = 'Administrator' if user.is_superuser else 'Staff'
                    if hasattr(user, 'profile') and user.profile.role:
                        profile_role = user.profile.role

                    assigned_roles = [profile_role]
                    normalized_roles = {
                        role.strip().lower().replace(' ', '_')
                        for role in (group_roles + assigned_roles)
                        if role and role.strip()
                    }
                    roles_set = set(normalized_roles)
                    roles_set.add(profile_role.lower().replace(' ', '_'))

                    user_type = 'admin' if (user.is_superuser or 'administrator' in roles_set or 'admin' in roles_set) else 'staff'
                    if profile_role.lower() in ['labour', 'worker']:
                        user_type = profile_role.lower()

                    is_admin = any(role in roles_set for role in {'admin', 'super_admin', 'administrator', 'principal'})
                    can_view_all = is_admin
                    can_create = is_admin
                    can_upload_asset_images = is_admin

                    return Response({
                        'success': True,
                        'refresh': str(refresh),
                        'access': str(refresh.access_token),
                        'username': user.username,
                        'full_name': user.get_full_name() or user.username,
                        'roles': sorted(roles_set),
                        'user_type': user_type,
                        'is_teacher': False,
                        'is_class_teacher': False,
                        'is_department_head': False,
                        'is_librarian': False,
                        'is_warden': False,
                        'is_driver': False,
                        'last_login': user.last_login,
                        'is_admin': is_admin,
                        'can_view_all': can_view_all,
                        'can_create': can_create,
                        'must_reset_password': bool(getattr(user, 'must_reset_password', False)),
                        'add_security': False,
                        'can_upload_asset_images': can_upload_asset_images,
                    }, status=status.HTTP_200_OK)
                return Response({'success': False, 'message': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
            else:
                return Response({'success': False, 'message': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)



        except json.JSONDecodeError:
            return Response({'success': False, 'message': 'Invalid JSON'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'success': False, 'message': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def user_logout(request):
    """
    Simple JWT logout endpoint — just returns a success message.
    Client should handle token deletion.
    """
    return Response({'success': True, 'message': 'Logged out. Please delete your tokens on the client.'}, status=status.HTTP_200_OK)


@api_view(['POST'])
def force_password_reset(request):
    user = request.user
    new_password = request.data.get("password")

    if not new_password:
        return Response({"detail": "New password is required"}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.must_reset_password = False
    user.save()

    return Response({"detail": "Password updated successfully"}, status=status.HTTP_200_OK)


# DRF Built-in Token Authentication Login
class CustomAuthToken(ObtainAuthToken):
    """Custom token authentication view with additional user data."""
    
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        
        # Get or create token
        token, created = Token.objects.get_or_create(user=user)
        
        # Get user roles
        roles = list(user.groups.values_list("name", flat=True))
        
        return Response({
            'success': True,
            'token': token.key,
            'username': user.username,
            'full_name': user.get_full_name(),
            'email': user.email,
            'roles': roles,
            'last_login': user.last_login,
        }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def token_logout(request):
    """
    Token-based logout - deletes the user's token.
    """
    try:
        # Delete the user's token
        request.user.auth_token.delete()
        return Response({
            'success': True, 
            'message': 'Successfully logged out.'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'success': False,
            'message': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    """Health check and service status endpoint."""
    return Response({
        'status': 'online',
        'service': 'Fertilizer Management System API',
        'version': '1.0.0',
        'endpoints': {
            'login': '/api/login/',
            'logout': '/api/logout/',
            'token_login': '/api/token-login/',
            'admin': '/admin/',
        }
    }, status=status.HTTP_200_OK)
