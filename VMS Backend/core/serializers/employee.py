from rest_framework import serializers

class ApproveVisitSerializer(serializers.Serializer):
    """Empty serializer for approving a visit request."""
    pass

class RejectVisitSerializer(serializers.Serializer):
    """Serializer for rejecting a visit request."""
    rejection_reason = serializers.CharField(required=True)

class BlacklistVisitSerializer(serializers.Serializer):
    """Serializer for blacklisting a visitor."""
    blacklist_reason = serializers.CharField(required=True)
 