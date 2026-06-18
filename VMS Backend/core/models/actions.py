from django.db import models
from .users import CustomUser
from .visits import VisitRequest, Visit

class Notification(models.Model):
    """Model for in-app notifications."""

    NOTIFICATION_TYPE_CHOICES = [
        ('visit_request', 'Visit Request'), 
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('blacklisted', 'Blacklisted'),
        ('checkin', 'Check In'),
        ('checkout', 'Check Out'),
        ('account_approved', 'Account Approved'),
        ('account_rejected', 'Account Rejected'),
        ('checkout_summary', 'Checkout Summary'),
    ]

    recipient = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='notifications'
    )
    sender_name = models.CharField(max_length=200, default='VMS System')
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(
        max_length=30, choices=NOTIFICATION_TYPE_CHOICES
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Notification #{self.id} → {self.recipient.email}: {self.title}'

    class Meta:
        ordering = ['-created_at']

class Blacklist(models.Model):
    """Model tracking blacklisted visitors."""

    visitor = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='blacklist_records'
    )
    reason = models.TextField()
    blacklisted_by = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='blacklisted_by_me'
    )
    blacklisted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Blacklist #{self.id} - {self.visitor.full_name} by {self.blacklisted_by.full_name}'

    class Meta:
        ordering = ['-blacklisted_at']

class CalendarEvent(models.Model):
    """Model for calendar events auto-created on system actions."""

    EVENT_TYPE_CHOICES = [
        ('visit_request', 'Visit Request'),
        ('checkin', 'Check In'),
        ('checkout', 'Check Out'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('blacklisted', 'Blacklisted'),
        ('account_approved', 'Account Approved'),
    ]

    title = models.CharField(max_length=255)
    event_type = models.CharField(max_length=30, choices=EVENT_TYPE_CHOICES)
    related_visit_request = models.ForeignKey(
        VisitRequest, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='calendar_events'
    )
    related_visit = models.ForeignKey(
        Visit, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='calendar_events'
    )
    related_user = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='calendar_events'
    )
    event_date = models.DateField()
    event_time = models.TimeField()
    description = models.TextField()
    visible_to_roles = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'CalendarEvent #{self.id} - {self.title} ({self.event_type})'

    class Meta:
        ordering = ['-event_date', '-event_time']
