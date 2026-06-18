from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from core.models import Role, CustomUser
from core.serializers import RoleSerializer, SwitchRoleSerializer
from core.permissions import IsAdminRole

class RoleViewSet(viewsets.ViewSet):
    """
    ViewSet for Role management and switching for authenticated users.
    """
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def list_roles(self, request):
        """GET /api/roles/list_roles/ - List all available roles in the system."""
        roles = Role.objects.all()
        serializer = RoleSerializer(roles, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def my_roles(self, request):
        """GET /api/roles/my_roles/ - List roles assigned to the current user."""
        roles = request.user.roles.all()
        serializer = RoleSerializer(roles, many=True)
        return Response({
            'active_role': request.user.role,
            'assigned_roles': serializer.data
        }, status=status.HTTP_200_OK)
 
    @action(detail=False, methods=['post'])
    def switch(self, request):
        """POST /api/roles/switch/ - Switch active role."""
        serializer = SwitchRoleSerializer(data=request.data)
        if serializer.is_valid():
            target_role_name = serializer.validated_data['target_role']
            
            # Allow switching only if the user has that role assigned in M2M
            if not request.user.roles.filter(name__iexact=target_role_name).exists():
                return Response(
                    {'error': f"You do not have permission to switch to the '{target_role_name}' role."},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Switch the active role
            request.user.role = target_role_name
            request.user.save()
            return Response(
                {'message': f"Successfully switched to '{target_role_name}' role."},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminRoleViewSet(viewsets.ViewSet):
    """
    ViewSet for Admin to assign roles to users.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]
    
    @action(detail=True, methods=['get'], url_path='current')
    def get_user_roles(self, request, pk=None):
        """GET /api/admin/roles/users/<id>/current/ - Get current roles for a user."""
        try:
            user = CustomUser.objects.get(id=pk)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
            
        serializer = RoleSerializer(user.roles.all(), many=True)
        return Response({
            'active_role': user.role,
            'assigned_roles': serializer.data
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='assign')
    def assign_roles(self, request, pk=None):
        """POST /api/admin/roles/users/<id>/assign/ - Assign roles to a user."""
        try:
            user = CustomUser.objects.get(id=pk)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
            
        role_names = request.data.get('roles', [])
        if not isinstance(role_names, list):
            return Response({'error': 'Roles must be a list of strings.'}, status=status.HTTP_400_BAD_REQUEST)

        # Normalize and validate role names
        role_names = [r.lower() for r in role_names if isinstance(r, str)]
        valid_role_names = [choice[0] for choice in CustomUser.ROLE_CHOICES]
        invalid_roles = [r for r in role_names if r not in valid_role_names]
        if invalid_roles:
            return Response(
                {'error': f'One or more invalid roles provided: {", ".join(invalid_roles)}.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update user's roles (M2M)
        if not role_names:
            # FALLBACK: If all roles are deselected, restore the native/original role
            fallback_role_name = (user.original_role or 'visitor').lower()
            role_obj, _ = Role.objects.get_or_create(name=fallback_role_name)
            user.roles.set([role_obj])
            user.role = fallback_role_name
            user.save()
            return Response({
                'message': f'All roles were deselected. Fallback to native role: {fallback_role_name}.',
                'active_role': user.role,
                'is_fallback': True
            }, status=status.HTTP_200_OK)

        roles = []
        for role_name in set(role_names):
            role_obj, _ = Role.objects.get_or_create(name=role_name)
            roles.append(role_obj)

        user.roles.set(roles)
        
        # If we removed the role the user is CURRENTLY using,
        # we must switch their active role to one they still have.
        if user.role not in role_names:
            user.role = role_names[0] # Fallback to first available role
            user.save()

        return Response({
            'message': f'Roles updated successfully for {user.email}.',
            'new_active_role': user.role
        }, status=status.HTTP_200_OK)
