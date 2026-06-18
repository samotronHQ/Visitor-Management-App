import os
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from django.utils import timezone

from core.models import CustomUser
from core.serializers import (
    RegisterSerializer, LoginSerializer, UserProfileSerializer,
    UpdateProfileSerializer
)
from core.utils import (
    send_email_notification, create_notification,
    create_calendar_event, notify_all_role
)

class AuthViewSet(viewsets.ViewSet):
    """
    ViewSet for handling user authentication and profile management.
    """

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def register(self, request):
        """POST /api/auth/register/ - Register a new user."""
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Welcome notification and email are now handled by post_save signals in signals.py
        notify_all_role(
            role='admin',
            sender_name='VMS System',
            title=f'New Registration - {user.full_name} ({user.role})',
            message=(
                f'{user.full_name} has registered as {user.role}. '
                f'Please review and approve their account.'
            ),
            notification_type='visit_request',
        )

        now = timezone.now()
        create_calendar_event(
            title=f'New Registration - {user.full_name}',
            event_type='account_approved',
            event_date=now.date(),
            event_time=now.time(),
            description=f'{user.full_name} registered as {user.role}.',
            visible_to_roles='admin', 
            related_user=user,
        )

        profile_data = UserProfileSerializer(user, context={'request': request}).data
        success_message = 'Registration successful.' if user.is_approved else 'Registration successful. Waiting for admin approval.'

        return Response({
            'message': success_message,
            'user': profile_data,
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def login(self, request):
        """POST /api/auth/login/ - Login and get JWT tokens."""
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            errors = serializer.errors
            if 'error' in errors:
                error_msg = errors['error'][0] if isinstance(errors['error'], list) else errors['error']
                if 'blacklisted' in str(error_msg).lower():
                    return Response(
                        {'error': 'Your account has been blacklisted. Contact admin.', 'detail': 'Your account has been blacklisted. Contact admin.'},
                        status=status.HTTP_403_FORBIDDEN
                    )
                return Response({'error': str(error_msg), 'detail': str(error_msg)}, status=status.HTTP_401_UNAUTHORIZED)
            if 'non_field_errors' in errors:
                for err in errors['non_field_errors']:
                    if 'blacklisted' in str(err).lower():
                        return Response(
                            {'error': 'Your account has been blacklisted. Contact admin.', 'detail': 'Your account has been blacklisted. Contact admin.'},
                            status=status.HTTP_403_FORBIDDEN
                        )
                return Response({'error': 'Invalid email or password.', 'detail': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)
            return Response({'detail': 'Invalid credentials provided.', 'errors': errors}, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        profile_data = UserProfileSerializer(user, context={'request': request}).data

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': profile_data,
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def logout(self, request):
        """POST /api/auth/logout/ - Logout and blacklist refresh token."""
        try:
            refresh_token = request.data.get('refresh')
            if not refresh_token:
                return Response({'error': 'Refresh token is required.'}, status=status.HTTP_400_BAD_REQUEST)
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        except TokenError:
            return Response({'error': 'Invalid or expired token.'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """GET /api/auth/me/ - Get current user profile."""
        serializer = UserProfileSerializer(request.user, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['patch'], permission_classes=[IsAuthenticated])
    def update_profile(self, request):
        """PATCH /api/auth/update-profile/ - Update current user profile."""
        serializer = UpdateProfileSerializer(
            request.user, data=request.data, partial=True,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        profile = UserProfileSerializer(request.user, context={'request': request})
        return Response(profile.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def refresh(self, request):
        """POST /api/auth/token/refresh/ - Refresh JWT access token."""
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response({'error': 'Refresh token is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            refresh = RefreshToken(refresh_token)
            return Response({'access': str(refresh.access_token)}, status=status.HTTP_200_OK)
        except TokenError:
            return Response({'error': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)
