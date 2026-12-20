import logging

from celery import shared_task

from server.apps.ads.models import Advertisement
from server.apps.notifications.emails.services import AdvertisementEmailNotificationsService
from server.apps.users.services import UserService


@shared_task
def notify_staff_about_new_advertisement_by_email(advertisement_id: int) -> None:
    advertisement = (
        Advertisement.objects.filter(id=advertisement_id)
        .select_related("author", "species")
        .prefetch_related("images")
        .first()
    )
    if not advertisement:
        logging.warning(f"Advertisement with id: {advertisement_id} was not found")
        return

    staff_emails = UserService.get_staff_emails()
    if staff_emails:
        service = AdvertisementEmailNotificationsService(advertisement)
        service.send_advertisement_to_emails(staff_emails)
