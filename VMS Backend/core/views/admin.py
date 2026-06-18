from datetime import timedelta
from django.db.models import Count, Avg, Q
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from core.models import CustomUser, VisitRequest, Visit, Notification, Blacklist, CalendarEvent
from core.serializers import (
    UserProfileSerializer, VisitRequestDetailSerializer,
    CalendarEventSerializer, BlacklistRecordSerializer
)
from core.permissions import IsAdminRole
from core.utils import send_email_notification, create_notification, create_calendar_event

class StandardPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

class AdminViewSet(viewsets.ViewSet):
    """
    ViewSet for Admin-only operations: Dashboard, User Management, Reports.
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        """GET /api/admin/dashboard/ - Admin dashboard with real DB stats."""
        today = timezone.now().date() 
        seven_days_ago = today - timedelta(days=6)

        total_users = CustomUser.objects.count()
        total_approved = CustomUser.objects.filter(is_approved=True, is_blacklisted=False).count()
        total_blacklisted = CustomUser.objects.filter(is_blacklisted=True).count()
        
        total_visitors = CustomUser.objects.filter(roles__name='visitor', is_approved=True).distinct().count()
        total_employees = CustomUser.objects.filter(roles__name='employee', is_approved=True).distinct().count()
        total_security = CustomUser.objects.filter(roles__name='security', is_approved=True).distinct().count()
        pending_approvals = CustomUser.objects.filter(is_approved=False, is_rejected=False).count()

        # Visit stats
        total_visit_requests = VisitRequest.objects.count()
        visits_today = VisitRequest.objects.filter(visit_date=today).count()
        pending_visits = VisitRequest.objects.filter(status='pending').count()
        approved_visits = VisitRequest.objects.filter(status='approved').count()
        approved_visits_today = VisitRequest.objects.filter(status='approved', visit_date=today).count()

        currently_inside = Visit.objects.filter(check_in_time__isnull=False, check_out_time__isnull=True).count()

        visitors_per_day = []
        for i in range(7):
            d = seven_days_ago + timedelta(days=i)
            visitors_per_day.append({'date': str(d), 'count': VisitRequest.objects.filter(visit_date=d).count()})

        status_breakdown = {
            'pending': pending_visits,
            'approved': approved_visits,
            'rejected': VisitRequest.objects.filter(status='rejected').count(),
            # For the summary cards, we include the total blacklisted users if that's what the UI expects
            'blacklisted': total_blacklisted or VisitRequest.objects.filter(Q(status='blacklisted') | Q(visitor__is_blacklisted=True)).count(),
        }

        # Recent activities
        recent_activities = []
        visit_requests = VisitRequest.objects.select_related('visitor', 'host').order_by('-created_at')[:5]
        for vr in visit_requests:
            visitor_name = vr.visitor.full_name if vr.visitor else "Unknown Visitor"
            host_name = vr.host.full_name if vr.host else "N/A"
            recent_activities.append({
                'id': vr.id,
                'type': 'visit_request',
                'title': f'New Request: {visitor_name}',
                'description': f'To meet {host_name} for {vr.purpose_of_visit}',
                'status': vr.status,
                'timestamp': str(vr.created_at),
            })

        return Response({
            'stats': {
                'total_users': total_users,
                'total_approved': total_approved,
                'total_blacklisted': total_blacklisted,
                'blacklisted': total_blacklisted, # Generic key
                'blacklisted_users': total_blacklisted,
                'total_visitors': total_visitors,
                'total_employees': total_employees,
                'total_security': total_security,
                'pending_approvals': pending_approvals,
                'total_visit_requests': total_visit_requests,
                'total_visits': visits_today, # Card usually shows today's visits
                'approved_visits': approved_visits_today, # Card usually shows today's approved visits
                'currently_inside': currently_inside,
            },
            'visitors_per_day': visitors_per_day,
            'status_breakdown': status_breakdown,
            'recent_activities': recent_activities,
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='all-visits')
    def all_visits(self, request):
        """GET /api/admin/all-visits/ - paginated list of all visit requests with filters."""
        queryset = VisitRequest.objects.select_related('visitor', 'host').prefetch_related('visit_log').all()

        visit_status = request.query_params.get('status')
        search = request.query_params.get('search')
        visit_date = request.query_params.get('date')

        if visit_status:
            visit_status = visit_status.lower()
            if visit_status == 'blacklisted':
                queryset = queryset.filter(Q(status__iexact='blacklisted') | Q(visitor__is_blacklisted=True))
            else:
                queryset = queryset.filter(status__iexact=visit_status)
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

    @action(detail=False, methods=['get'], url_path='pending-users')
    def pending_users(self, request):
        """GET /api/admin/pending-users/ - All users awaiting approval (not yet rejected)."""
        users = CustomUser.objects.filter(is_approved=False, is_rejected=False).order_by('-created_at')
        serializer = UserProfileSerializer(users, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='approve-user', pk_url_kwarg='user_id')
    def approve_user(self, request, user_id=None):
        """POST /api/admin/approve-user/<user_id>/ - Approve a user account."""
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        user.is_approved = True
        user.save()

        return Response({'message': f'User {user.email} approved.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='reject-user', pk_url_kwarg='user_id')
    def reject_user(self, request, user_id=None):
        """POST /api/admin/reject-user/<user_id>/ - Mark a user as rejected (denied)."""
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        reason = request.data.get('reason', 'Account registration rejected by admin.')
        user.is_rejected = True
        user.is_approved = False
        user.rejection_reason = reason
        user.save()

        # Auto-reject any pending/approved visit requests for this visitor
        if user.roles.filter(name='visitor').exists():
            # Update existing requests
            VisitRequest.objects.filter(visitor=user, status__in=['pending', 'approved']).update(
                status='rejected', rejection_reason=f"Account rejected: {reason}"
            )
            
            # If no visit request exists, create a placeholder record for the "All Visits" log
            if not VisitRequest.objects.filter(visitor=user).exists():
                VisitRequest.objects.create(
                    visitor=user,
                    host=None,
                    purpose_of_visit='Account Registration Approval',
                    visit_date=user.created_at.date(),
                    status='rejected',
                    rejection_reason=reason
                )

        return Response({'message': f'User {user.email} rejected.'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='all-users')
    def all_users(self, request):
        """
        GET /api/admin/all-users/?role=admin&search=name&blacklisted=true
        Filtered user list. Supports blacklisted filter.
        """
        queryset = CustomUser.objects.all().order_by('-created_at')

        role = request.query_params.get('role')
        search = request.query_params.get('search')
        blacklisted = request.query_params.get('blacklisted')
        rejected = request.query_params.get('rejected')

        if role and role.lower() != 'all roles':
            queryset = queryset.filter(roles__name=role.lower()).distinct()

        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(email__icontains=search)
            )

        # Filter for blacklisted or rejected users
        if blacklisted and blacklisted.lower() == 'true':
            queryset = queryset.filter(is_blacklisted=True)
        if rejected and rejected.lower() == 'true':
            queryset = queryset.filter(is_rejected=True)

        serializer = UserProfileSerializer(queryset, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['delete'], url_path='delete-user', pk_url_kwarg='user_id')
    def delete_user(self, request, user_id=None):
        user = CustomUser.objects.get(id=user_id)
        user.delete()
        return Response({'message': 'User deleted.'}, status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'])
    def reports(self, request):
        """
        GET /api/admin/reports/?from=YYYY-MM-DD&to=YYYY-MM-DD
        Get statistics for a specific range, now includes blacklisted users detail.
        """
        start_date = request.query_params.get('from')
        end_date = request.query_params.get('to')

        queryset = VisitRequest.objects.all()

        if start_date and end_date:
            queryset = queryset.filter(visit_date__range=[start_date, end_date])

        total_users = CustomUser.objects.count()
        total_approved = CustomUser.objects.filter(is_approved=True, is_blacklisted=False).count()
        total_blacklisted = CustomUser.objects.filter(is_blacklisted=True).count()

        # Breakthrough by native roles
        total_visitors = CustomUser.objects.filter(roles__name='visitor').distinct().count()
        total_employees = CustomUser.objects.filter(roles__name='employee').distinct().count()
        total_security = CustomUser.objects.filter(roles__name='security').distinct().count()

        total_visits = queryset.count()
        pending = queryset.filter(status='pending').count()
        approved = queryset.filter(status='approved').count()
        rejected = queryset.filter(status='rejected').count()
        blacklisted_visits = queryset.filter(Q(status='blacklisted') | Q(visitor__is_blacklisted=True)).count()

        # Group by day
        daily_stats = queryset.values('visit_date').annotate(count=Count('id')).order_by('visit_date')

        # Monthly trend
        monthly_trend = queryset.annotate(month=TruncMonth('visit_date')).values('month').annotate(total=Count('id')).order_by('month')

        # Detailed visit records for the table
        detailed_records = VisitRequest.objects.filter(
            visit_date__range=[start_date, end_date] if start_date and end_date else [timezone.now().date(), timezone.now().date()]
        ).select_related('visitor', 'host').prefetch_related('visit_log').order_by('-created_at')
        visit_serializer = VisitRequestDetailSerializer(detailed_records, many=True, context={'request': request})

        # Blacklisted users with full details
        blacklisted_users_qs = Blacklist.objects.select_related('visitor', 'blacklisted_by').order_by('-blacklisted_at')
        if start_date and end_date:
            blacklisted_users_qs = blacklisted_users_qs.filter(blacklisted_at__date__range=[start_date, end_date])
        blacklist_serializer = BlacklistRecordSerializer(blacklisted_users_qs, many=True, context={'request': request})

        # All currently blacklisted users (for the users section of reports)
        blacklisted_user_profiles = CustomUser.objects.filter(is_blacklisted=True).order_by('-updated_at')
        blacklisted_user_serializer = UserProfileSerializer(blacklisted_user_profiles, many=True, context={'request': request})

        return Response({
            'total_users': total_users,
            'total_approved': total_approved,
            'total_blacklisted': total_blacklisted,
            'total_visitors': total_visitors,
            'total_employees': total_employees,
            'total_security': total_security,
            'total_visits': total_visits,
            'status_breakdown': {
                'pending': pending,
                'approved': approved,
                'rejected': rejected,
                'blacklisted': total_blacklisted or blacklisted_visits, # Aligning with dashboard summary card expectation
            },
            'daily_stats': list(daily_stats),
            'monthly_trend': list(monthly_trend),
            'detailed_records': visit_serializer.data,
            'blacklisted_users': blacklisted_user_serializer.data,
            'blacklist_records': blacklist_serializer.data,
            'total_blacklisted_users': blacklisted_user_profiles.count(),
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def calendar(self, request):
        queryset = CalendarEvent.objects.filter(visible_to_roles__icontains='admin')
        month = request.query_params.get('month')
        year = request.query_params.get('year')
        if month and year:
            queryset = queryset.filter(event_date__month=int(month), event_date__year=int(year))
        serializer = CalendarEventSerializer(queryset, many=True, context={'request': request})
        return Response({'events': serializer.data}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='blacklist-user', pk_url_kwarg='user_id')
    def blacklist_user(self, request, user_id=None):
        """POST /api/admin/blacklist-user/<user_id>/ - Blacklist a user."""
        try:
            visitor = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        reason = request.data.get('reason', 'No reason provided by admin.')

        # Mark user as blacklisted
        visitor.is_blacklisted = True
        visitor.save()

        # Update user's current requests to blacklisted
        VisitRequest.objects.filter(visitor=visitor, status__in=['pending', 'approved']).update(status='blacklisted', blacklist_reason=reason)

        # Ensure a record exists for the "All Visits" log (Blacklisted filter)
        if not VisitRequest.objects.filter(visitor=visitor).exists():
            VisitRequest.objects.create(
                visitor=visitor,
                host=None,
                purpose_of_visit='Account Blacklisted by Admin',
                visit_date=timezone.now().date(),
                status='blacklisted',
                blacklist_reason=reason
            )

        # Create Blacklist record
        Blacklist.objects.create(
            visitor=visitor,
            reason=reason,
            blacklisted_by=request.user
        )

        return Response({'message': f'User {visitor.email} has been blacklisted.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='unblock-user', pk_url_kwarg='user_id')
    def unblock_user(self, request, user_id=None):
        """POST /api/admin/unblock-user/<user_id>/ - Unblock a blacklisted user."""
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not user.is_blacklisted:
            return Response({'error': 'User is not blacklisted.'}, status=status.HTTP_400_BAD_REQUEST)

        # Unblock the user
        user.is_blacklisted = False
        user.save()

        # Revert blacklisted visit requests to rejected
        reverted_count = VisitRequest.objects.filter(
            visitor=user, status='blacklisted'
        ).update(status='rejected', rejection_reason='Blacklist revoked by admin.')

        # Send notification to the user
        create_notification(
            recipient=user,
            sender_name=request.user.full_name,
            title='Account Unblocked',
            message='Your account has been unblocked by the admin. You can now log in and submit visit requests again.',
            notification_type='account_approved',
        )

        # Send email notification
        send_email_notification(
            subject='Account Unblocked - VMS',
            message=(
                f'Dear {user.full_name},\n\n'
                f'Your account has been unblocked by the admin.\n'
                f'You can now log in and submit visit requests again.\n\n'
                f'Regards,\nVMS System'
            ),
            recipient_list=[user.email],
        )

        return Response({
            'message': f'User {user.email} has been unblocked.',
            'reverted_visits': reverted_count,
        }, status=status.HTTP_200_OK)
