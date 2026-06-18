from rest_framework import serializers
from core.models import Notification, CalendarEvent

class NotificationSerializer(serializers.ModelSerializer):
    """Serializer for notifications."""
    class Meta:
        model = Notification
        fields = [
            'id', 'sender_name', 'title', 'message',
            'notification_type', 'is_read', 'created_at',
        ]
        read_only_fields = fields

class CalendarEventSerializer(serializers.ModelSerializer):
    """Serializer for calendar events."""
    related_visitor = serializers.SerializerMethodField()
    related_host = serializers.SerializerMethodField()
    related_purpose = serializers.SerializerMethodField()

    class Meta:
        model = CalendarEvent
        fields = [
            'id', 'title', 'event_type', 'event_date', 'event_time',
            'description', 'related_visitor', 'related_host',
            'related_purpose', 'created_at',
        ]

    def get_related_visitor(self, obj): 
        if obj.related_visit_request:
            return obj.related_visit_request.visitor.full_name
        if obj.related_user:
            return obj.related_user.full_name
        return None

    def get_related_host(self, obj):
        if obj.related_visit_request:
            return obj.related_visit_request.host.full_name
        return None

    def get_related_purpose(self, obj):
        if obj.related_visit_request:
            return obj.related_visit_request.purpose_of_visit
        return None
