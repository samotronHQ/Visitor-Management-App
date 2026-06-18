from django.urls import path
from core.views import RoleViewSet, AdminRoleViewSet

roles_urlpatterns = [
    # Role listing and switching for authenticated users
    path('', RoleViewSet.as_view({'get': 'list_roles'}), name='list-roles'),
    path('my-roles/', RoleViewSet.as_view({'get': 'my_roles'}), name='my-roles'),
    path('switch/', RoleViewSet.as_view({'post': 'switch'}), name='switch-role'),
    
    # Admin only role assignment
    path('admin/users/<int:pk>/assign/', AdminRoleViewSet.as_view({'post': 'assign_roles'}), name='admin-assign-roles'),
    path('admin/users/<int:pk>/current/', AdminRoleViewSet.as_view({'get': 'get_user_roles'}), name='admin-get-roles'),
]
 