import uuid
from django.db import models
from .users import CustomUser

class VisitRequest(models.Model):
    """Model representing a visit request from a visitor to an employee host."""

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'), 
        ('rejected', 'Rejected'),
        ('blacklisted', 'Blacklisted'),
    ]

    visitor = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='visit_requests'
    )
    host = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='hosted_visits'
    )
    purpose_of_visit = models.TextField()
    visit_date = models.DateField()
    status = models.CharField( 
        max_length=20, choices=STATUS_CHOICES, default='pending'
    )
    rejection_reason = models.TextField(null=True, blank=True)
    blacklist_reason = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def clean(self):
        from django.core.exceptions import ValidationError
        #if self.host and self.host.role != 'employee':
        #raise ValidationError('Host must be an employee.')
        
        # Checks if the host record HAS the 'employee' role assigned
        if self.host and not self.host.roles.filter(name='employee').exists():
            raise ValidationError('Host must have the employee role assigned.') #changed

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'Visit Request #{self.id} - {self.visitor.full_name} → {self.host.full_name} ({self.status})'

    class Meta:
        ordering = ['-created_at']

class Visit(models.Model):
    """Model representing an actual visit with check-in/check-out tracking."""

    visit_request = models.OneToOneField(
        VisitRequest, on_delete=models.SET_NULL, null=True, blank=True, related_name='visit_log'
    )
    gate_pass_id = models.UUIDField(
        default=uuid.uuid4, unique=True, editable=False
    )
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    duration_display = models.CharField(max_length=150, null=True, blank=True)
    qr_code = models.ImageField(
        upload_to='qr_codes/', null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Visit #{self.id} - Gate Pass: {self.gate_pass_id}'

    class Meta:
        ordering = ['-created_at']
