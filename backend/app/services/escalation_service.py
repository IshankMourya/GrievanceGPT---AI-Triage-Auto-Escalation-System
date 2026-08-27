from datetime import datetime, timedelta
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.repositories.grievance_repo import GrievanceRepository
from app.db.models.grievance import Grievance, GrievanceStatusHistory
from app.services.ai_service import AIService
from app.adapters.sms_adapter import NotificationAdapter

class EscalationService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.grievance_repo = GrievanceRepository(db)
        self.ai_service = AIService(db)

    async def check_and_escalate_overdue_grievances(self, threshold_days: int = 14) -> List[Grievance]:
        all_pending = await self.grievance_repo.get_all(status="Pending")
        escalated_list = []
        now = datetime.utcnow()
        cutoff_date = now - timedelta(days=threshold_days)

        for grievance in all_pending:
            if grievance.filed_date and grievance.filed_date <= cutoff_date:
                grievance.status = "Escalated"
                grievance.escalated_date = now
                grievance.escalation_reason = f"No action taken for over {threshold_days} days."
                
                dept_name = grievance.department.name_en if grievance.department else "Nodal Department"
                
                # Generate AI Escalation Letter
                escalation_letter = await self.ai_service.generate_escalation_letter(
                    grievance_id=grievance.registration_number,
                    dept_name=dept_name,
                    days_pending=(now - grievance.filed_date).days,
                    summary=grievance.subject
                )
                grievance.escalation_letter = escalation_letter

                history = GrievanceStatusHistory(
                    grievance_id=grievance.id,
                    old_status="Pending",
                    new_status="Escalated",
                    changed_by="SYSTEM_AUTO_ESCALATOR",
                    notes=f"Auto-escalated by system: Exceeded {threshold_days} day resolution benchmark."
                )
                await self.grievance_repo.add_history(history)
                escalated_list.append(grievance)

                await NotificationAdapter.send_sms(
                    mobile="Citizen",
                    message=f"Notice: Grievance {grievance.registration_number} has been auto-escalated to Appellate Officer."
                )

        await self.db.flush()
        return escalated_list

    async def manual_escalate(self, grievance_id: str, reason: str) -> Grievance:
        grievance = await self.grievance_repo.get_by_id(grievance_id)
        if not grievance:
            raise ValueError("Grievance not found.")

        now = datetime.utcnow()
        grievance.status = "Escalated"
        grievance.escalated_date = now
        grievance.escalation_reason = reason

        dept_name = grievance.department.name_en if grievance.department else "Nodal Department"
        days_pending = (now - (grievance.filed_date or now)).days

        grievance.escalation_letter = await self.ai_service.generate_escalation_letter(
            grievance_id=grievance.registration_number,
            dept_name=dept_name,
            days_pending=max(days_pending, 14),
            summary=f"{grievance.subject} - {reason}"
        )

        history = GrievanceStatusHistory(
            grievance_id=grievance.id,
            old_status=grievance.status,
            new_status="Escalated",
            changed_by="USER_MANUAL_ESCALATION",
            notes=f"Citizen manually triggered escalation: {reason}"
        )
        await self.grievance_repo.add_history(history)
        await self.db.flush()
        return grievance
