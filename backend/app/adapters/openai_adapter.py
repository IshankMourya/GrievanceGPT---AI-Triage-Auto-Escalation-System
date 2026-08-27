import json
import logging
from typing import Optional, Dict, Any
from app.core.config import settings

logger = logging.getLogger("grievancegpt.adapters.openai")

class OpenAIAdapter:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        self.model = settings.OPENAI_MODEL
        self.client = None
        if self.api_key:
            try:
                from openai import AsyncOpenAI
                self.client = AsyncOpenAI(api_key=self.api_key)
            except Exception as e:
                logger.warning(f"Failed to initialize AsyncOpenAI client: {e}")

    async def classify_text(self, text: str, departments_summary: str) -> Optional[Dict[str, Any]]:
        if not self.client:
            return None
        
        system_prompt = (
            "You are an AI assistant for India's CPGRAMS grievance platform.\n"
            "Given a citizen's complaint, classify it into the most appropriate department code.\n"
            "Available departments:\n" + departments_summary + "\n\n"
            "Return valid JSON in this format:\n"
            "{\n"
            '  "department_code": "DEPT_CODE",\n'
            '  "confidence_score": 0.95,\n'
            '  "reasoning": "Brief explanation",\n'
            '  "keywords": ["keyword1", "keyword2"]\n'
            "}"
        )
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Citizen Complaint: {text}"}
                ],
                response_format={"type": "json_object"},
                temperature=0.2
            )
            content = response.choices[0].message.content
            return json.loads(content)
        except Exception as e:
            logger.error(f"OpenAI classification error: {e}")
            return None

    async def generate_formal_draft(self, raw_text: str, dept_name: str, citizen_name: str = "Citizen") -> Optional[str]:
        if not self.client:
            return None

        prompt = (
            f"Convert this citizen complaint into a formal government petition to the Nodal Officer of '{dept_name}'.\n"
            f"Citizen Name: {citizen_name}\n"
            f"Raw Complaint: {raw_text}\n\n"
            "Format standard formal petition structure:\n"
            "To,\n"
            "The Nodal Officer / Public Grievance Officer,\n"
            "[Department Name]\n"
            "Government of India\n\n"
            "Subject: [Clear, concise subject]\n\n"
            "Respected Sir/Madam,\n\n"
            "[Well structured detailed petition narrative]\n\n"
            "Thanking you,\n"
            "Yours faithfully,\n"
            "[Citizen Name]"
        )
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI draft generation error: {e}")
            return None

    async def generate_escalation_letter(self, grievance_id: str, dept_name: str, days_pending: int, details: str) -> Optional[str]:
        if not self.client:
            return None

        prompt = (
            f"Draft a formal Appellate Authority Escalation Letter for CPGRAMS Grievance #{grievance_id}.\n"
            f"Department: {dept_name}\n"
            f"Days Pending without update: {days_pending}\n"
            f"Original Complaint Summary: {details}\n\n"
            "Generate an urgent formal notice demanding immediate intervention by the Nodal Secretary / Appellate Authority."
        )
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI escalation letter generation error: {e}")
            return None
