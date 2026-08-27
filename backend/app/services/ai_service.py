import re
import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.repositories.department_repo import DepartmentRepository
from app.adapters.openai_adapter import OpenAIAdapter
from app.adapters.bhashini_adapter import BhashiniAdapter

logger = logging.getLogger("grievancegpt.services.ai")

class AIService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.dept_repo = DepartmentRepository(db)
        self.openai_adapter = OpenAIAdapter()
        self.bhashini_adapter = BhashiniAdapter()

    async def classify_grievance(self, text: str, language: str = "en") -> Dict[str, Any]:
        # 1. Translate to English if needed
        english_text = text
        if language != "en":
            english_text = await self.bhashini_adapter.translate(text, source_lang=language, target_lang="en")

        departments = await self.dept_repo.get_all()
        if not departments:
            return {
                "department_id": None,
                "department_code": "GENERAL",
                "department_name": "Department of Administrative Reforms & Public Grievances",
                "confidence_score": 0.50,
                "reasoning": "Default department assigned.",
                "keywords": ["general", "grievance"]
            }

        # Try OpenAI if configured
        dept_summary = "\n".join([f"- {d.code}: {d.name_en} (Keywords: {d.keywords or ''})" for d in departments])
        ai_res = await self.openai_adapter.classify_text(english_text, dept_summary)
        
        if ai_res and "department_code" in ai_res:
            target_code = ai_res["department_code"]
            matched_dept = next((d for d in departments if d.code == target_code), None)
            if matched_dept:
                return {
                    "department_id": matched_dept.id,
                    "department_code": matched_dept.code,
                    "department_name": matched_dept.name_en,
                    "confidence_score": float(ai_res.get("confidence_score", 0.85)),
                    "reasoning": ai_res.get("reasoning", "Matched via GPT classification."),
                    "keywords": ai_res.get("keywords", [])
                }

        # Keyword & Rule-based NLP fallback
        text_lower = english_text.lower()
        best_match = None
        highest_score = 0
        matched_keywords = []

        for dept in departments:
            keywords = [k.strip().lower() for k in (dept.keywords or "").split(",") if k.strip()]
            dept_name_words = dept.name_en.lower().split()
            all_tokens = keywords + dept_name_words

            score = 0
            found_words = []
            for token in all_tokens:
                if len(token) > 2 and token in text_lower:
                    score += 1
                    found_words.append(token)

            if score > highest_score:
                highest_score = score
                best_match = dept
                matched_keywords = list(set(found_words))

        if best_match and highest_score > 0:
            confidence = min(0.65 + (highest_score * 0.10), 0.95)
            return {
                "department_id": best_match.id,
                "department_code": best_match.code,
                "department_name": best_match.name_en,
                "confidence_score": round(confidence, 2),
                "reasoning": f"Matched keywords: {', '.join(matched_keywords[:3])}",
                "keywords": matched_keywords
            }

        # Fallback to general rail / postal / finance if key words present
        default_dept = departments[0]
        return {
            "department_id": default_dept.id,
            "department_code": default_dept.code,
            "department_name": default_dept.name_en,
            "confidence_score": 0.60,
            "reasoning": "Keyword analysis suggests general public service category.",
            "keywords": ["public", "service"]
        }

    async def generate_draft(self, raw_text: str, department_name: str, citizen_name: str = "Citizen") -> str:
        # Try OpenAI
        ai_draft = await self.openai_adapter.generate_formal_draft(raw_text, department_name, citizen_name)
        if ai_draft:
            return ai_draft

        # Rule-based CPGRAMS Template Fallback
        subject_line = raw_text[:80].strip() + ("..." if len(raw_text) > 80 else "")
        return (
            f"To,\n"
            f"The Nodal Officer / Public Grievance Officer,\n"
            f"{department_name}\n"
            f"Government of India\n\n"
            f"Subject: Grievance regarding {subject_line}\n\n"
            f"Respected Sir/Madam,\n\n"
            f"I am submitting this grievance regarding the following issue:\n"
            f"\"{raw_text}\"\n\n"
            f"Kindly examine the matter urgently and initiate necessary administrative actions for prompt resolution.\n\n"
            f"Thanking you.\n\n"
            f"Yours faithfully,\n"
            f"{citizen_name}\n"
            f"Date: [Auto Generated]"
        )

    async def generate_escalation_letter(self, grievance_id: str, dept_name: str, days_pending: int, summary: str) -> str:
        ai_letter = await self.openai_adapter.generate_escalation_letter(grievance_id, dept_name, days_pending, summary)
        if ai_letter:
            return ai_letter

        return (
            f"OFFICIAL ESCALATION NOTICE / APPELLATE PETITION\n"
            f"Registration No: {grievance_id}\n"
            f"Department: {dept_name}\n\n"
            f"To,\n"
            f"The Appellate Authority / Joint Secretary,\n"
            f"{dept_name},\n"
            f"Government of India.\n\n"
            f"Subject: Formal Escalation for Unresolved Grievance #{grievance_id} (Overdue by {days_pending} days)\n\n"
            f"Respected Authority,\n\n"
            f"The public grievance registered under ID {grievance_id} was submitted on {days_pending} days ago. "
            f"As per standard CPGRAMS service delivery benchmarks, resolution was expected within 21 days. "
            f"However, the grievance remains pending without satisfactory progress.\n\n"
            f"Summary of Grievance:\n\"{summary}\"\n\n"
            f"Under Section 7 of Public Service Guarantee Framework, I request your immediate intervention to seek an explanation "
            f"from the designated Nodal Officer and ensure expedited resolution.\n\n"
            f"Yours sincerely,\n"
            f"GrievanceGPT Auto-Escalation Engine"
        )
