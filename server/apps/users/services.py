from django.db.models import Q

from .models import User


class UserService:
    """Service to manage users."""

    @staticmethod
    def get_staff_telegram_ids() -> list[int]:
        """Get telegram ids of staff users who have them listed."""
        return User.objects.filter(is_staff=True, telegram_id__isnull=False).values_list(
            "telegram_id", flat=True
        )

    @staticmethod
    def get_staff_emails() -> list[str]:
        return User.objects.filter(Q(is_staff=True) & ~Q(email="")).values_list("email", flat=True)
