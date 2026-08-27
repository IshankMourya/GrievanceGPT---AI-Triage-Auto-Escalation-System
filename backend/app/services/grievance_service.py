import random
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status

from app.db.repositories.grievance_repo import GrievanceRepository
from app.db.repositories.department_repo import DepartmentRepository
from app.db.models.grievance import Grievance, GrievanceStatusHistory, Attachment
from app.services.ai_service import AIService
from app.adapters.sms_adapter import NotificationAdapter

class GrievanceService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.grievance_repo = GrievanceRepository(db)
        self.dept_repo = DepartmentRepository(db)
        self.ai_service = AIService(db)

    def _generate_registration_number(self) -> str:
        year = datetime.utcnow().year
        rand_num = random.randint(100000, 999999)
        return f"CPGRAMS-{year}-{rand_num}"

    async def create_grievance(
        self,
        user_id: str,
        subject: str,
        description: str,
        department_id: Optional[str] = None,
        language: str = "en",
        attachments: Optional[List[Dict[str, Any]]] = None
    ) -> Grievance:
        reg_num = self._generate_registration_number()
        
        # If department not provided, auto classify
        dept_name = "General Department"
        if not department_id:
            classification = await self.ai_service.classify_grievance(description, language=language)
            department_id = classification.get("department_id")
            dept_name = classification.get("department_name", dept_name)
        else:
            dept = await self.dept_repo.get_by_id(department_id)
            if dept:
                dept_name = dept.name_en

        # Generate formal draft
        formal_draft = await self.ai_service.generate_draft(description, dept_name)

        filed_date = datetime.utcnow()
        expected_resolution_date = filed_date + timedelta(days=21)

        new_grievance = Grievance(
            registration_number=reg_num,
            user_id=user_id,
            department_id=department_id,
            subject=subject,
            description=description,
            formal_draft=formal_draft,
            status="Pending",
            language=language,
            filed_date=filed_date,
            expected_resolution_date=expected_resolution_date
        )

        created_grievance = await self.grievance_repo.create(new_grievance)

        # Initial history record
        history = GrievanceStatusHistory(
            grievance_id=created_grievance.id,
            old_status=None,
            new_status="Pending",
            changed_by=user_id,
            notes="Grievance filed successfully via GrievanceGPT platform."
        )
        await self.grievance_repo.add_history(history)

        # Attachments
        if attachments:
            for att in attachments:
                attachment_obj = Attachment(
                    grievance_id=created_grievance.id,
                    file_name=att.get("file_name", "document.pdf"),
                    file_url=att.get("file_url", "https://storage.grievancegpt.gov.in/sample.pdf"),
                    file_type=att.get("file_type", "application/pdf"),
                    file_size=att.get("file_size", 1024)
                )
                self.db.add(attachment_obj)

        await self.db.flush()
        
        # Trigger SMS notification mock
        await NotificationAdapter.send_sms(
            mobile="Citizen",
            message=f"Your grievance has been registered. Reg No: {reg_num}. Expected resolution by: {expected_resolution_date.strftime('%Y-%m-%d')}."
        )

        return await self.grievance_repo.get_by_id(created_grievance.id)

    async def track_grievance(self, registration_number: str) -> Optional[Grievance]:
        grievance = await self.grievance_repo.get_by_registration_number(registration_number.strip().upper())
        if not grievance:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Grievance with registration number '{registration_number}' not found."
            )
        return grievance

    async def update_status(self, grievance_id: str, new_status: str, changed_by: str, notes: Optional[str] = None) -> Grievance:
        grievance = await self.grievance_repo.get_by_id(grievance_id)
        if not grievance:
            raise HTTPException(status_code=404, detail="Grievance not found.")

        old_status = grievance.status
        grievance.status = new_status
        if new_status == "Resolved":
            grievance.resolved_date = datetime.utcnow()
        elif new_status == "Escalated":
            grievance.escalated_date = datetime.utcnow()

        history = GrievanceStatusHistory(
            grievance_id=grievance.id,
            old_status=old_status,
            new_status=new_status,
            changed_by=changed_by,
            notes=notes or f"Status updated to {new_status}"
        )
        await self.grievance_repo.add_history(history)
        await self.db.flush()
        return grievance
