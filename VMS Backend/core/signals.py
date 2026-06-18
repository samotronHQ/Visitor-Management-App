import os
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from django.utils import timezone

from core.models import CustomUser, VisitRequest, Visit
from core.utils import (
    send_email_notification, send_email_with_attachment,
    create_notification, notify_all_role
)

@receiver(post_save, sender=CustomUser)
def handle_user_signals(sender, instance, created, **kwargs): 
    """
    Handle CustomUser signals: Welcome email and Approval notification.
    """
    from core.models import Role
    if created:
        # Auto-assign the primary role to the Many-to-Many roles inventory
        role_obj, _ = Role.objects.get_or_create(name=instance.role.lower())
        instance.roles.add(role_obj)

        # Welcome email for new registration 
        send_email_notification( 
            subject='Welcome to VMS!',
            message=(
                f'Dear {instance.full_name},\n\n'
                f'Thank you for registering on the Visitor Management System as a {instance.role}.\n'
                f'Your account is pending admin approval. You will be notified once approved.\n\n'
                f'Regards,\nVMS System'
            ),
            recipient_list=[instance.email],
        )
    else:
        # Check if active role is in inventory, add if missing
        if instance.role:
            role_obj, _ = Role.objects.get_or_create(name=instance.role.lower())
            if not instance.roles.filter(id=role_obj.id).exists():
                instance.roles.add(role_obj)


@receiver(post_save, sender=VisitRequest)
def handle_visit_request_signals(sender, instance, created, **kwargs):
    """
    Handle VisitRequest signals: Host notification and Status updates.
    """
    if created:
        # Notify host about new request (only if host exists)
        if instance.host:
            send_email_notification(
                subject=f'New Visit Request - {instance.visitor.full_name if instance.visitor else "Unknown"}',
                message=(
                    f'Dear {instance.host.full_name},\n\n'
                    f'{instance.visitor.full_name if instance.visitor else "A visitor"} has requested a visit on {instance.visit_date}.\n'
                    f'Purpose: {instance.purpose_of_visit}.\n\n'
                    f'Please login to approve or reject the request.'
                ),
                recipient_list=[instance.host.email]
            )
    else:
        # Status change notifications (only if visitor exists)
        if not instance.visitor:
            return

        if instance.status == 'approved':
             send_email_notification(
                subject='Visit Approved - VMS',
                message=(
                    f'Dear {instance.visitor.full_name},\n\n'
                    f'Your visit request for {instance.visit_date} has been approved' + (f' by {instance.host.full_name}.' if instance.host else '.')
                ),
                recipient_list=[instance.visitor.email]
            )
        elif instance.status == 'rejected':
            send_email_notification(
                subject='Visit Rejected - VMS',
                message=(
                    f'Dear {instance.visitor.full_name},\n\n'
                    f'Your visit request for {instance.visit_date} was rejected. Reason: {instance.rejection_reason}'
                ),
                recipient_list=[instance.visitor.email]
            )
        elif instance.status == 'blacklisted':
            send_email_notification(
                subject='Account Blacklisted - VMS',
                message=(
                    f'Dear {instance.visitor.full_name},\n\n'
                    f'You have been blacklisted from the system. Reason: {instance.blacklist_reason}'
                ),
                recipient_list=[instance.visitor.email]
            )

@receiver(post_save, sender=Visit)
def handle_visit_log_signals(sender, instance, created, **kwargs):
    """
    Handle Visit logs: QR code on check-in and summary on check-out.
    """
    if created:
        # Send QR code on check-in
        if instance.qr_code:
            qr_full_path = os.path.join(settings.MEDIA_ROOT, instance.qr_code.name)
            send_email_with_attachment(
                subject=f'Check-In Confirmation - {instance.gate_pass_id}',
                message=(
                    f'Dear {instance.visit_request.visitor.full_name},\n\n'
                    f'You have successfully checked in.\n'
                    f'Gate Pass ID: {instance.gate_pass_id}\n\n'
                    f'Please find your QR code attached.'
                ),
                recipient_list=[instance.visit_request.visitor.email],
                attachment_path=qr_full_path
            )
    elif instance.check_out_time:
        # Send checkout summary (only to existing parties)
        recipient_list = []
        if instance.visit_request:
            if instance.visit_request.visitor:
                recipient_list.append(instance.visit_request.visitor.email)
            if instance.visit_request.host:
                recipient_list.append(instance.visit_request.host.email)
        
        if recipient_list:
            send_email_notification(
                subject='Visit Summary - VMS',
                message=(
                    f'Dear Visitor,\n\n'
                    f'You have checked out. Total duration: {instance.duration_display}.'
                ),
                recipient_list=recipient_list
            )
