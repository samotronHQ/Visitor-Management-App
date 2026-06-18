from rest_framework import serializers
from core.models import CustomUser

class VisitRequestCreateSerializer(serializers.Serializer):
    """Serializer for creating a new visit request."""
    host_id = serializers.IntegerField(required=True)
    purpose_of_visit = serializers.CharField(required=True)
    visit_date = serializers.DateField(required=True)

    def validate_host_id(self, value):
        try:
            # Checked single role field
            #CustomUser.objects.get(id=value, role='employee', is_approved=True)

            host = CustomUser.objects.get(id=value, is_approved=True)
            if not host.roles.filter(name='employee').exists():
                raise CustomUser.DoesNotExist #changed
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError('Invalid host. Host must be an approved employee.')
        return value

class EmployeeListSerializer(serializers.ModelSerializer):
    """Serializer for listing employees (for visitor to select host)."""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = CustomUser
        fields = ['id', 'full_name', 'email', 'profile_picture'] 
