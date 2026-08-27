import logging

logger = logging.getLogger("grievancegpt.adapters.sms")

class NotificationAdapter:
    """SMS / WhatsApp / Email notification dispatcher mock."""
    @staticmethod
    async def send_sms(mobile: str, message: str) -> bool:
        logger.info(f"📱 [SMS Mock] Sent to {mobile}: {message}")
        return True

    @staticmethod
    async def send_email(email: str, subject: str, body: str) -> bool:
        logger.info(f"📧 [Email Mock] Sent to {email} | Subject: {subject}")
        return True
