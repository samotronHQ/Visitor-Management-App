from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.models import Notification
from core.serializers import NotificationSerializer

class NotificationViewSet(viewsets.ViewSet):
    """
    ViewSet for Notification operations: List, Mark Read, etc.
    """
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'], url_path='')
    def list_notifications(self, request):
        """GET /api/notifications/ - All notifications for current user."""
        queryset = Notification.objects.filter(recipient=request.user).order_by('-created_at')
        serializer = NotificationSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='unread-count')
    def unread_count(self, request): 
        """GET /api/notifications/unread-count/ - Count of unread notifications."""
        count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        return Response({'count': count}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='mark-read', pk_url_kwarg='notification_id')
    def mark_read(self, request, notification_id=None):
        try:
            notification = Notification.objects.get(id=notification_id, recipient=request.user)
        except Notification.DoesNotExist:
            return Response({'error': 'Notification not found.'}, status=status.HTTP_404_NOT_FOUND)

        notification.is_read = True
        notification.save()
        return Response({'message': 'Marked as read.'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='mark-all-read')
    def mark_all_read(self, request):
        Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
        return Response({'message': 'All marked as read.'}, status=status.HTTP_200_OK)
