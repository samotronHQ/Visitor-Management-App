from django.db.models import Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.models import CustomUser, VisitRequest, Blacklist, CalendarEvent
from core.serializers import (
    VisitRequestDetailSerializer, RejectVisitSerializer,
    BlacklistVisitSerializer, CalendarEventSerializer
)
from core.permissions import IsEmployeeRole, IsApprovedUser
from core.utils import (
    send_email_notification, create_notification,
    create_calendar_event, notify_all_role
)

class EmployeeViewSet(viewsets.ViewSet):
    """ 
    ViewSet for Employee operations: Approving/Rejecting visits, etc.
    """
    permission_classes = [IsAuthenticated, IsApprovedUser, IsEmployeeRole]

    @action(detail=False, methods=['get'], url_path='pending-visitors')
    def pending_visitors(self, request):
        """GET /api/employee/pending-visitors/ - Pending visit requests for this host."""
        queryset = VisitRequest.objects.filter(host=request.user, status='pending').select_related('visitor', 'host')
        serializer = VisitRequestDetailSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='approve', pk_url_kwarg='visit_request_id')
    def approve(self, request, visit_request_id=None):
        try:
            visit_request = VisitRequest.objects.get(id=visit_request_id, host=request.user)
        except VisitRequest.DoesNotExist:
            return Response({'error': 'Visit request not found.'}, status=status.HTTP_404_NOT_FOUND)

        if visit_request.status != 'pending':
            return Response({'error': f'Visit request is already {visit_request.status}.'}, status=status.HTTP_400_BAD_REQUEST)

        visit_request.status = 'approved'
        visit_request.save()

        # Notification/Email handled by signals.py

        return Response({'message': f'Visit request #{visit_request_id} approved.', 'status': 'approved'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='reject', pk_url_kwarg='visit_request_id')
    def reject(self, request, visit_request_id=None):
        visit_request = VisitRequest.objects.get(id=visit_request_id, host=request.user)
        serializer = RejectVisitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        visit_request.status = 'rejected'
        visit_request.rejection_reason = serializer.validated_data['rejection_reason']
        visit_request.save()

        # Email handled by signals.py

        return Response({'message': f'Visit request rejected.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='blacklist', pk_url_kwarg='visit_request_id')
    def blacklist(self, request, visit_request_id=None):
        visit_request = VisitRequest.objects.get(id=visit_request_id, host=request.user)
        serializer = BlacklistVisitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        visit_request.status = 'blacklisted'
        visit_request.blacklist_reason = serializer.validated_data['blacklist_reason']
        visit_request.save()

        visitor = visit_request.visitor
        visitor.is_blacklisted = True
        visitor.save()

        # Create Blacklist record
        Blacklist.objects.create(
            visitor=visitor,
            reason=serializer.validated_data['blacklist_reason'],
            blacklisted_by=request.user
        )

        return Response({'message': f'{visitor.full_name} blacklisted.'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='visit-history')
    def visit_history(self, request):
        """GET /api/employee/visit-history/ - Past visits for this host with filters."""
        queryset = VisitRequest.objects.filter(host=request.user).select_related('visitor', 'host').prefetch_related('visit_log')

        visit_status = request.query_params.get('status')
        search = request.query_params.get('search')
        visit_date = request.query_params.get('date')

        if visit_status:
            queryset = queryset.filter(status=visit_status)
        if search:
            queryset = queryset.filter(
                Q(visitor__first_name__icontains=search) |
                Q(visitor__last_name__icontains=search) |
                Q(visitor__email__icontains=search)
            )
        if visit_date:
            queryset = queryset.filter(visit_date=visit_date)

        serializer = VisitRequestDetailSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def calendar(self, request):
        queryset = CalendarEvent.objects.filter(visible_to_roles__icontains='employee', related_visit_request__host=request.user)
        serializer = CalendarEventSerializer(queryset, many=True, context={'request': request})
        return Response({'events': serializer.data}, status=status.HTTP_200_OK)
