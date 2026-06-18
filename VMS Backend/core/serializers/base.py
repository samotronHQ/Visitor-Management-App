from rest_framework import serializers
from core.models import VisitRequest, Visit, Blacklist, CustomUser
from .auth import UserProfileSerializer

class VisitLogSerializer(serializers.ModelSerializer):
    """Serializer for Visit (check-in/check-out log)."""
    qr_code_url = serializers.SerializerMethodField()

    class Meta:
        model = Visit
        fields = [
            'id', 'gate_pass_id', 'check_in_time', 'check_out_time',
            'duration_seconds', 'duration_display', 'qr_code', 'qr_code_url',
            'created_at',
        ]
 
    def get_qr_code_url(self, obj):
        if obj.qr_code:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.qr_code.url)
            return obj.qr_code.url
        return None

class VisitRequestDetailSerializer(serializers.ModelSerializer):
    """Serializer for detailed visit request representation."""
    visitor = UserProfileSerializer(read_only=True)
    host = UserProfileSerializer(read_only=True)
    visit_log = VisitLogSerializer(read_only=True)
    check_in_time = serializers.SerializerMethodField()
    check_out_time = serializers.SerializerMethodField()
    stay_duration = serializers.SerializerMethodField()
    total_duration = serializers.SerializerMethodField()

    class Meta:
        model = VisitRequest
        fields = [
            'id', 'visitor', 'host', 'purpose_of_visit', 'visit_date',
            'status', 'rejection_reason', 'blacklist_reason',
            'visit_log', 'check_in_time', 'check_out_time', 'stay_duration', 'total_duration',
            'created_at', 'updated_at',
        ]

    def get_check_in_time(self, obj):
        try:
            if obj.visit_log:
                return obj.visit_log.check_in_time
        except:
            return None
        return None

    def get_check_out_time(self, obj):
        try:
            if obj.visit_log:
                return obj.visit_log.check_out_time
        except:
            return None
        return None

    def get_stay_duration(self, obj):
        try:
            log = obj.visit_log
            if log:
                if log.check_out_time:
                    return log.duration_display
                if log.check_in_time:
                    from django.utils import timezone
                    from core.utils import calculate_duration
                    try:
                        _, display = calculate_duration(log.check_in_time, timezone.now())
                        return f"{display} (Live)"
                    except:
                        return "Just arrived"
        except:
             return "Not Checked In"
        return "Not Checked In"

    def get_total_duration(self, obj):
        return self.get_stay_duration(obj)

class BlacklistRecordSerializer(serializers.ModelSerializer):
    """Serializer for Blacklist records — used in reports."""
    visitor_name = serializers.CharField(source='visitor.full_name', read_only=True)
    visitor_email = serializers.EmailField(source='visitor.email', read_only=True)
    visitor_id = serializers.IntegerField(source='visitor.id', read_only=True)
    visitor_role = serializers.CharField(source='visitor.role', read_only=True)
    blacklisted_by_name = serializers.CharField(source='blacklisted_by.full_name', read_only=True)

    class Meta:
        model = Blacklist
        fields = [
            'id', 'visitor_id', 'visitor_name', 'visitor_email', 'visitor_role',
            'reason', 'blacklisted_by_name', 'blacklisted_at',
        ]

