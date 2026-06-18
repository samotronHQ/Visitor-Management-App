import os
from django.conf import settings
from django.db.models import Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.models import VisitRequest, Visit, CalendarEvent
from core.serializers import (
    VisitRequestDetailSerializer, CheckInSerializer,
    CheckOutSerializer, CalendarEventSerializer, UserProfileSerializer
)
from core.permissions import IsSecurityRole, IsApprovedUser, IsAdminOrSecurity
from core.utils import (
    calculate_duration, generate_qr_code,
    send_email_notification, send_email_with_attachment,
    create_notification, create_calendar_event, notify_all_role
)
from core.views.admin import StandardPagination

class SecurityViewSet(viewsets.ViewSet):
    """
    ViewSet for Security operations: Check-in, Check-out, etc.
    """
    permission_classes = [IsAuthenticated, IsApprovedUser, IsSecurityRole]
 
    @action(detail=False, methods=['get'], url_path='visitors-list')
    def visitors_list(self, request):
        """GET /api/security/visitors-list/ - All visit requests with filters."""
        queryset = VisitRequest.objects.select_related('visitor', 'host').prefetch_related('visit_log').all()

        visit_status = request.query_params.get('status')
        search = request.query_params.get('search')
        visit_date = request.query_params.get('date')

        if visit_status:
            queryset = queryset.filter(status=visit_status)
        if search:
            queryset = queryset.filter(
                Q(visitor__first_name__icontains=search) |
                Q(visitor__last_name__icontains=search) |
                Q(visitor__email__icontains=search) |
                Q(host__first_name__icontains=search) |
                Q(host__last_name__icontains=search)
            )
        if visit_date:
            queryset = queryset.filter(visit_date=visit_date)

        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = VisitRequestDetailSerializer(page, many=True, context={'request': request})
        return paginator.get_paginated_response(serializer.data)

    @action(detail=False, methods=['get'], url_path='active-visits', permission_classes=[IsAuthenticated, IsApprovedUser, IsAdminOrSecurity])
    def active_visits(self, request):
        """GET /api/security/active-visits/ - Currently checked-in visitors."""
        queryset = Visit.objects.filter(check_in_time__isnull=False, check_out_time__isnull=True).select_related('visit_request__visitor', 'visit_request__host')
        data = []
        for visit in queryset:
            vr = visit.visit_request
            if not vr:
                continue
            
            visitor_name = vr.visitor.full_name if vr.visitor else "Unknown Visitor"
            visitor_email = vr.visitor.email if vr.visitor else "N/A"
            host_name = vr.host.full_name if vr.host else "N/A"
            host_email = vr.host.email if vr.host else "N/A"
            
            data.append({
                'id': visit.id,
                'gate_pass_id': str(visit.gate_pass_id),
                'visitor_name': visitor_name,
                'visitor_email': visitor_email,
                'visitor_profile_picture': request.build_absolute_uri(vr.visitor.profile_picture.url) if vr.visitor and vr.visitor.profile_picture else None,
                'host_name': host_name,
                'host_email': host_email,
                'purpose_of_visit': vr.purpose_of_visit,
                'visit_date': str(vr.visit_date),
                'check_in_time': str(visit.check_in_time),
                'visit_request_id': vr.id,
            })
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='checkin', permission_classes=[IsAuthenticated, IsApprovedUser, IsAdminOrSecurity])
    def checkin(self, request):
        serializer = CheckInSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        visit_request_id = serializer.validated_data['visit_request_id']
        visit_request = VisitRequest.objects.get(id=visit_request_id)
        visitor = visit_request.visitor
        host = visit_request.host
        now = timezone.now()

        visit = Visit.objects.create(visit_request=visit_request, check_in_time=now)
        qr_path = generate_qr_code(
            gate_pass_id=visit.gate_pass_id,
            visitor_id=visitor.id if visitor else 0,
            visitor_name=visitor.full_name if visitor else "Unknown",
            visitor_email=visitor.email if visitor else "N/A",
            purpose=visit_request.purpose_of_visit,
            host_name=host.full_name if host else "N/A",
            host_email=host.email if host else "N/A",
            visit_date=visit_request.visit_date,
            checkin_time=now,
            current_status=visit_request.status,
        )
        visit.qr_code = qr_path
        visit.save()

        # Notification/Email handled by signals.py

        return Response({'message': f'{visitor.full_name if visitor else "Visitor"} checked in.', 'visit_id': visit.id, 'gate_pass_id': str(visit.gate_pass_id)}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='checkout', permission_classes=[IsAuthenticated, IsApprovedUser, IsAdminOrSecurity])
    def checkout(self, request):
        serializer = CheckOutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        visit = serializer.validated_data['visit_id'] # Real Visit object
        now = timezone.now()
        
        visit.check_out_time = now
        dur_sec, dur_disp = calculate_duration(visit.check_in_time, visit.check_out_time)
        visit.duration_seconds = dur_sec
        visit.duration_display = dur_disp
        visit.save()

        vr = visit.visit_request
        visitor = vr.visitor if vr else None
        
        # Summary notification/email handled by signals.py

        return Response({'message': f'{visitor.full_name if visitor else "Visitor"} checked out successfully.', 'duration': dur_disp}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def calendar(self, request):
        queryset = CalendarEvent.objects.filter(visible_to_roles__icontains='security')
        month = request.query_params.get('month')
        year = request.query_params.get('year')
        if month and year:
            queryset = queryset.filter(event_date__month=int(month), event_date__year=int(year))
        serializer = CalendarEventSerializer(queryset, many=True, context={'request': request})
        return Response({'events': serializer.data}, status=status.HTTP_200_OK)
