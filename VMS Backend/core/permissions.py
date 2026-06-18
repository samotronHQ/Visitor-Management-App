"""
VMS Permission Classes
Role-based access control for all API endpoints.
Uses M2M 'roles' field so users with multiple assigned roles
can access all their role-specific endpoints.
"""

from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Allow access to users who have the admin role assigned."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            # Only allowed if the ACTIVE role was 'admin'
            #return request.user.role == 'admin'
            # and request.user.roles.filter(name='admin').exists() 
            and request.user.roles.filter(name='admin').exists() #changed
        )


class IsEmployeeRole(BasePermission):
    """Allow access to users who have the employee role assigned."""

    def has_permission(self, request, view):
        return ( 
            request.user
            and request.user.is_authenticated
            and request.user.roles.filter(name='employee').exists()
        )


class IsVisitorRole(BasePermission):
    """Allow access to users who have the visitor role assigned."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.roles.filter(name='visitor').exists()
        )


class IsSecurityRole(BasePermission):
    """Allow access to users who have the security role assigned."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.roles.filter(name='security').exists()
        )


class IsAdminOrSecurity(BasePermission):
    """Allow access to users who have admin or security role assigned."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.roles.filter(name__in=['admin', 'security']).exists()
        )


class IsApprovedUser(BasePermission):
    """Allow access only to approved users."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and bool(request.user.is_approved)
        )
