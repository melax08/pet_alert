from django.conf import settings
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags

from server.apps.ads.models import Advertisement


class EmailService:
    def send_mail(
        self, subject: str, message: str, recipients: list[str], html_message: str | None = None
    ) -> None:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            recipients,
            html_message=html_message,
        )


class AdvertisementEmailNotificationsService:
    def __init__(self, advertisement: Advertisement) -> None:
        self._advertisement = advertisement
        self._email_service = EmailService()

    def send_advertisement_to_emails(self, emails: list[str]) -> None:
        html_message = render_to_string(
            "notifications/new_advertisement.html",
            {
                "advertisement": self._advertisement,
                "site_url": f"https://{settings.DOMAIN_NAME}",
            },
        )

        self._email_service.send_mail(
            subject=f"Создано новое объявление на сайте {settings.DOMAIN_NAME}",
            message=strip_tags(html_message),
            html_message=html_message,
            recipients=emails,
        )
