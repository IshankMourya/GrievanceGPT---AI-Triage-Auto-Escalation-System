import logging
from app.adapters.sms_adapter import NotificationAdapter

logger = logging.getLogger("grievancegpt.services.notification")

class NotificationService:
    @staticmethod
    async def notify_status_change(mobile: str, reg_number: str, new_status: str):
        msg = f"CPGRAMS Update: Grievance {reg_number} status changed to '{new_status}'."
        await NotificationAdapter.send_sms(mobile, msg)
