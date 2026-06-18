from rest_framework import serializers
from core.models import VisitRequest, Visit

class CheckInSerializer(serializers.Serializer):
    """Serializer for visitor check-in."""
    visit_request_id = serializers.IntegerField(required=True)

    def validate_visit_request_id(self, value):
        try:
            visit_request = VisitRequest.objects.get(id=value)
        except VisitRequest.DoesNotExist:
            raise serializers.ValidationError('Visit request not found.')
        if visit_request.status != 'approved':
            raise serializers.ValidationError('Visit request must be approved before check-in.')
        if hasattr(visit_request, 'visit_log'):
            raise serializers.ValidationError('Visitor has already been checked in.')
        return value

class CheckOutSerializer(serializers.Serializer): 
    """Serializer for visitor check-out."""
    visit_id = serializers.CharField(required=True)

    def validate_visit_id(self, value):
        from django.db.models import Q
        visit = None
        
        # 1. Try internal Visit ID
        if value.isdigit():
            visit = Visit.objects.filter(id=int(value)).first()
            
        # 2. Try VisitRequest ID 
        if not visit and value.isdigit():
            visit = Visit.objects.filter(visit_request_id=int(value)).first()
            
        # 3. Try numeric Gate Pass ID (if it's not a UUID)
        if not visit: 
            visit = Visit.objects.filter(gate_pass_id=value).first()
            
        if not visit:
            raise serializers.ValidationError('Visit record not found referencing this ID or Gate Pass.')
            
        if not visit.check_in_time:
            raise serializers.ValidationError('Visitor has not checked in yet.')
        if visit.check_out_time:
            raise serializers.ValidationError('Visitor has already been checked out.')
            
        return visit # Pass the object itself to the view
