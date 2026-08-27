from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.db.models.grievance import Grievance, GrievanceStatusHistory, Attachment

class GrievanceRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, grievance_id: str) -> Optional[Grievance]:
        stmt = select(Grievance).options(
            selectinload(Grievance.department),
            selectinload(Grievance.attachments),
            selectinload(Grievance.history)
        ).where(Grievance.id == grievance_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def get_by_registration_number(self, reg_num: str) -> Optional[Grievance]:
        stmt = select(Grievance).options(
            selectinload(Grievance.department),
            selectinload(Grievance.attachments),
            selectinload(Grievance.history)
        ).where(Grievance.registration_number == reg_num)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def get_by_user(self, user_id: str) -> List[Grievance]:
        stmt = select(Grievance).options(
            selectinload(Grievance.department)
        ).where(Grievance.user_id == user_id).order_by(Grievance.created_at.desc())
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def get_all(self, status: Optional[str] = None) -> List[Grievance]:
        stmt = select(Grievance).options(
            selectinload(Grievance.department),
            selectinload(Grievance.user)
        )
        if status:
            stmt = stmt.where(Grievance.status == status)
        stmt = stmt.order_by(Grievance.created_at.desc())
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def create(self, grievance: Grievance) -> Grievance:
        self.db.add(grievance)
        await self.db.flush()
        await self.db.refresh(grievance)
        return grievance

    async def add_history(self, history: GrievanceStatusHistory) -> GrievanceStatusHistory:
        self.db.add(history)
        await self.db.flush()
        return history
