"""
VMS Utility Functions
Email, QR code generation, notifications, calendar events, and duration calculation.
"""

import json
import logging
import os
import qrcode

from django.conf import settings
from django.core.mail import send_mail, EmailMultiAlternatives
from django.utils import timezone

logger = logging.getLogger(__name__)


def calculate_duration(check_in_time, check_out_time):
    """
    Calculate the duration between check-in and check-out.
    Returns (duration_seconds: int, duration_display: str).
    Example: (8130, "2 hours 15 minutes 30 seconds")
    Raises ValueError if times are invalid or duration is non-positive.
    """
    if not check_in_time or not check_out_time:
        raise ValueError('Both check_in_time and check_out_time are required.')

    delta = check_out_time - check_in_time
    total_seconds = int(delta.total_seconds())

    if total_seconds <= 0:
        raise ValueError('Check-out time must be after check-in time.')

    hours = total_seconds // 3600 
    minutes = (total_seconds % 3600) // 60 
    seconds = total_seconds % 60

    parts = []
    if hours > 0:
        parts.append(f'{hours} hour{"s" if hours != 1 else ""}')
    if minutes > 0:
        parts.append(f'{minutes} minute{"s" if minutes != 1 else ""}')
    if seconds > 0 or not parts:
        parts.append(f'{seconds} second{"s" if seconds != 1 else ""}')

    duration_display = ' '.join(parts)
    return total_seconds, duration_display


def generate_qr_code(gate_pass_id, visitor_id, visitor_name, visitor_email,
                     purpose, host_name, host_email,
                     visit_date, checkin_time, current_status):
    """
    Generate a QR code PNG with visit details encoded as JSON.
    Saves to media/qr_codes/{gate_pass_id}.png.
    Returns the relative file path.
    """
    qr_data = {
        'gate_pass_id': str(gate_pass_id),
        'visitor_id': visitor_id,
        'visitor_name': visitor_name,
        'visitor_email': visitor_email,
        'purpose': purpose,
        'host_name': host_name,
        'host_email': host_email,
        'visit_date': str(visit_date),
        'checkin_time': str(checkin_time) if checkin_time else None,
        'status': 'Checked In' if checkin_time else 'Checked Out',
    }

    qr_dir = os.path.join(settings.MEDIA_ROOT, 'qr_codes')
    os.makedirs(qr_dir, exist_ok=True)

    filename = f'{gate_pass_id}.png'
    filepath = os.path.join(qr_dir, filename)

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(json.dumps(qr_data))
    qr.make(fit=True)

    img = qr.make_image(fill_color='black', back_color='white')
    img.save(filepath)

    relative_path = f'qr_codes/{filename}'
    return relative_path


def send_email_notification(subject, message, recipient_list):
    """
    Send a plain text email via Django send_mail.
    Never raises an exception — catches and logs errors silently.
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipient_list,
            fail_silently=False,
        )
    except Exception as e:
        logger.error(f'Failed to send email to {recipient_list}: {e}')


def send_html_email(subject, html_content, recipient_list):
    """
    Send an HTML email using EmailMultiAlternatives.
    Falls back silently on error.
    """
    try:
        msg = EmailMultiAlternatives(
            subject=subject,
            body='Please view this email in an HTML-capable client.',
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=recipient_list,
        )
        msg.attach_alternative(html_content, 'text/html')
        msg.send(fail_silently=False)
    except Exception as e:
        logger.error(f'Failed to send HTML email to {recipient_list}: {e}')


def send_email_with_attachment(subject, message, recipient_list, attachment_path=None):
    """
    Send a plain text email with an optional file attachment.
    """
    try:
        msg = EmailMultiAlternatives(
            subject=subject,
            body=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=recipient_list,
        )
        if attachment_path and os.path.exists(attachment_path):
            msg.attach_file(attachment_path)
        msg.send(fail_silently=False)
    except Exception as e:
        logger.error(f'Failed to send email with attachment to {recipient_list}: {e}')


def create_notification(recipient, sender_name, title, message, notification_type):
    """
    Create a Notification database record.
    """
    from core.models import Notification
    return Notification.objects.create(
        recipient=recipient,
        sender_name=sender_name,
        title=title,
        message=message,
        notification_type=notification_type,
    )


def create_calendar_event(title, event_type, event_date, event_time,
                          description, visible_to_roles,
                          related_visit_request=None,
                          related_visit=None,
                          related_user=None):
    """
    Create a CalendarEvent database record.
    """
    from core.models import CalendarEvent
    return CalendarEvent.objects.create(
        title=title,
        event_type=event_type,
        event_date=event_date,
        event_time=event_time,
        description=description,
        visible_to_roles=visible_to_roles,
        related_visit_request=related_visit_request,
        related_visit=related_visit,
        related_user=related_user,
    )


def notify_all_role(role, sender_name, title, message, notification_type):
    """
    Create a notification for every user with the given role.
    Also sends an email to each user.
    """
    from core.models import CustomUser
    users = CustomUser.objects.filter(roles__name__iexact=role, is_approved=True).distinct()
    for user in users:
        create_notification(
            recipient=user,
            sender_name=sender_name,
            title=title,
            message=message,
            notification_type=notification_type,
        )
        send_email_notification(
            subject=title,
            message=message,
            recipient_list=[user.email],
        )
