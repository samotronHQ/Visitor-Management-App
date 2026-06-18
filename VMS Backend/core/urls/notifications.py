from django.urls import path
from core.views import NotificationViewSet

notification_urlpatterns = [
    path('', NotificationViewSet.as_view({'get': 'list_notifications'}), name='notifications-list'),
    path('unread-count/', NotificationViewSet.as_view({'get': 'unread_count'}), name='notifications-unread-count'),
    path('mark-read/<int:notification_id>/', NotificationViewSet.as_view({'post': 'mark_read'}), name='notifications-mark-read'),
    path('mark-all-read/', NotificationViewSet.as_view({'post': 'mark_all_read'}), name='notifications-mark-all-read'),
]
 