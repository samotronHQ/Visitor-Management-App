from django.urls import path
from core.views import AdminViewSet

admin_urlpatterns = [
    path('dashboard/', AdminViewSet.as_view({'get': 'dashboard'}), name='admin-dashboard'),
    path('all-visits/', AdminViewSet.as_view({'get': 'all_visits'}), name='admin-all-visits'),
    path('pending-users/', AdminViewSet.as_view({'get': 'pending_users'}), name='admin-pending-users'),
    path('approve-user/<int:user_id>/', AdminViewSet.as_view({'post': 'approve_user'}), name='admin-approve-user'),
    path('reject-user/<int:user_id>/', AdminViewSet.as_view({'post': 'reject_user'}), name='admin-reject-user'),
    path('all-users/', AdminViewSet.as_view({'get': 'all_users'}), name='admin-all-users'),
    path('delete-user/<int:user_id>/', AdminViewSet.as_view({'delete': 'delete_user'}), name='admin-delete-user'),
    path('reports/', AdminViewSet.as_view({'get': 'reports'}), name='admin-reports'),
    path('calendar/', AdminViewSet.as_view({'get': 'calendar'}), name='admin-calendar'),
    path('blacklist-user/<int:user_id>/', AdminViewSet.as_view({'post': 'blacklist_user'}), name='admin-blacklist-user'),
    path('unblock-user/<int:user_id>/', AdminViewSet.as_view({'post': 'unblock_user'}), name='admin-unblock-user'),
]
 