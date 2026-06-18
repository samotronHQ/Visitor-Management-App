import re
from rest_framework import serializers
from django.contrib.auth import authenticate
from core.models import CustomUser

class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile representation."""
    full_name = serializers.ReadOnlyField()
    blacklist_info = serializers.SerializerMethodField()
    roles = serializers.SlugRelatedField(many=True, read_only=True, slug_field='name')

    class Meta:
        model = CustomUser 
        fields = [
            'id', 'first_name', 'last_name', 'full_name', 'email',
            'role', 'roles', 'is_approved', 'is_rejected', 'is_blacklisted', 'profile_picture',
            'phone_number', 'created_at', 'updated_at', 'blacklist_info', 'rejection_reason',
        ]
        read_only_fields = ['id', 'email', 'role', 'is_approved', 'is_rejected',
                           'is_blacklisted', 'created_at', 'updated_at', 'rejection_reason']

    def get_blacklist_info(self, obj):
        """Return blacklist details if user is blacklisted, else None."""
        if not obj.is_blacklisted:
            return None
        record = obj.blacklist_records.order_by('-blacklisted_at').first()
        if not record:
            return {
                'reason': 'Manual blacklist (no record)',
                'blacklisted_by': 'System/Admin',
                'blacklisted_at': str(obj.updated_at),
            }
        return {
            'reason': record.reason,
            'blacklisted_by': record.blacklisted_by.full_name,
            'blacklisted_at': str(record.blacklisted_at),
        }

class RegisterSerializer(serializers.Serializer):
    """Serializer for user registration with full validation."""
    first_name = serializers.CharField(max_length=100, required=True)
    last_name = serializers.CharField(max_length=100, required=True)
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True)
    confirm_password = serializers.CharField(write_only=True, required=True)
    role = serializers.ChoiceField(
        choices=['admin', 'security', 'employee', 'visitor'], required=True
    )
    profile_picture = serializers.ImageField(required=False, allow_null=True)
    phone_number = serializers.CharField(max_length=15, required=False, allow_blank=True)

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return value

    def validate_profile_picture(self, value):
        if not value:
            return value
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('Profile picture must be less than 5MB.')
        valid_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
        if hasattr(value, 'content_type') and value.content_type not in valid_types:
            raise serializers.ValidationError('Invalid image format. Allowed: JPEG, PNG, GIF, WEBP.')
        return value

    def validate(self, data):
        password = data.get('password', '')
        confirm_password = data.get('confirm_password', '')
        if password != confirm_password:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        if len(password) < 8:
            raise serializers.ValidationError({'password': 'Password must be at least 8 characters long.'})
        if not re.search(r'[A-Z]', password):
            raise serializers.ValidationError({'password': 'Password must contain at least one uppercase letter.'})
        if not re.search(r'\d', password):
            raise serializers.ValidationError({'password': 'Password must contain at least one digit.'})
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.original_role = validated_data.get('role', 'visitor')
        user.set_password(password)
        user.save()
        return user

class LoginSerializer(serializers.Serializer):
    """Serializer for user login."""
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError({'error': 'Invalid email or password.'})
        if user.is_blacklisted:
            raise serializers.ValidationError({'error': 'Your account has been blacklisted. Contact admin.'})
        if user.is_rejected:
            raise serializers.ValidationError({'error': f'Your account registration was rejected. Reason: {user.rejection_reason or "No reason provided."}'})
        data['user'] = user
        return data

class UpdateProfileSerializer(serializers.ModelSerializer):
    """Serializer for updating user profile."""
    class Meta:
        model = CustomUser
        fields = ['first_name', 'last_name', 'phone_number', 'profile_picture']
        extra_kwargs = {
            'first_name': {'required': False},
            'last_name': {'required': False},
            'phone_number': {'required': False},
            'profile_picture': {'required': False},
        }

    def validate_profile_picture(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('Profile picture must be less than 5MB.')
        return value
