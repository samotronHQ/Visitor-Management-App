from rest_framework import serializers
from core.models import Role, CustomUser

class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['id', 'name', 'description']

class SwitchRoleSerializer(serializers.Serializer):
    target_role = serializers.CharField(required=True)

    def validate_target_role(self, value):
        role_name = value.lower()
        role_name_map = dict(CustomUser.ROLE_CHOICES)
        valid_choices = [key for key in role_name_map.keys()]
        if role_name not in valid_choices:
            raise serializers.ValidationError(f"Invalid role name. Must be one of: {', '.join(valid_choices)}.")
        return role_name
 