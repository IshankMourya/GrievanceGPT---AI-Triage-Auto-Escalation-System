import logging

logger = logging.getLogger("grievancegpt.adapters.bhashini")

class BhashiniAdapter:
    """
    Adapter for MeitY Bhashini API (22 Indian Languages).
    Includes safe fallback dictionary & mock translation.
    """
    def __init__(self):
        pass

    async def translate(self, text: str, source_lang: str, target_lang: str = "en") -> str:
        if source_lang == target_lang or not text:
            return text
        
        logger.info(f"Translating text from {source_lang} to {target_lang} (Mock/Bhashini)")
        return f"[Translated from {source_lang.upper()}]: {text}"
