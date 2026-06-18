from django.db.models import Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.models import CustomUser, VisitRequest, Visit
from core.serializers import (
    VisitRequestCreateSerializer, VisitRequestDetailSerializer,
    EmployeeListSerializer
)
from core.permissions import IsVisitorRole, IsApprovedUser
from core.utils import send_email_notification, create_notification, create_calendar_event

class VisitorViewSet(viewsets.ViewSet):
    """
    ViewSet for Visitor operations: Requesting visits, viewing own visits, etc.
    """
    permission_classes = [IsAuthenticated, IsApprovedUser, IsVisitorRole]

    @action(detail=False, methods=['post'], url_path='request-visit')
    def request_visit(self, request):
        """POST /api/visitor/request-visit/ - Submit a visit request."""
        serializer = VisitRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
 
        host = CustomUser.objects.get(id=serializer.validated_data['host_id'])
        visitor = request.user

        visit_request = VisitRequest.objects.create(
            visitor=visitor, host=host,
            purpose_of_visit=serializer.validated_data['purpose_of_visit'],
            visit_date=serializer.validated_data['visit_date'],
            status='pending',
        )

        # Visitor/Host notifications/emails are now handled by signals.py
        create_calendar_event(
            title=f'Visit Request - {visitor.full_name}',
            event_type='visit_request',
            event_date=visit_request.visit_date,
            event_time=timezone.now().time(),
            description=f'{visitor.full_name} requested visit.',
            visible_to_roles='admin,employee',
            related_visit_request=visit_request,
            related_user=visitor,
        )

        response_serializer = VisitRequestDetailSerializer(visit_request, context={'request': request})
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='my-visits')
    def my_visits(self, request):
        """GET /api/visitor/my-visits/ - Own visit history with filters."""
        queryset = VisitRequest.objects.filter(visitor=request.user).select_related('visitor', 'host').prefetch_related('visit_log')

        visit_status = request.query_params.get('status')
        search = request.query_params.get('search')
        visit_date = request.query_params.get('date')

        if visit_status:
            queryset = queryset.filter(status=visit_status)
        if search:
            queryset = queryset.filter(
                Q(host__first_name__icontains=search) |
                Q(host__last_name__icontains=search) |
                Q(host__email__icontains=search) |
                Q(purpose_of_visit__icontains=search)
            )
        if visit_date:
            queryset = queryset.filter(visit_date=visit_date)

        serializer = VisitRequestDetailSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='employees-list')
    def employees_list(self, request):
        #employees = CustomUser.objects.filter(role='employee', is_approved=True)
        employees = CustomUser.objects.filter(roles__name='employee', is_approved=True).distinct() #changed
        serializer = EmployeeListSerializer(employees, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['get'], url_path='my-qr', pk_url_kwarg='visit_id')
    def my_qr(self, request, visit_id=None):
        try:
            visit = Visit.objects.get(id=visit_id, visit_request__visitor=request.user)
        except Visit.DoesNotExist:
            return Response({'error': 'Visit not found.'}, status=status.HTTP_404_NOT_FOUND)

        qr_url = request.build_absolute_uri(visit.qr_code.url) if visit.qr_code else None
        return Response({
            'gate_pass_id': str(visit.gate_pass_id),
            'qr_code_url': qr_url,
            'visitor_name': visit.visit_request.visitor.full_name,
            'host_name': visit.visit_request.host.full_name,
        }, status=status.HTTP_200_OK)
