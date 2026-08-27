from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.models.department import Department

class DepartmentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all(self) -> List[Department]:
        result = await self.db.execute(select(Department).order_by(Department.name_en))
        return list(result.scalars().all())

    async def get_by_id(self, dept_id: str) -> Optional[Department]:
        result = await self.db.execute(select(Department).where(Department.id == dept_id))
        return result.scalars().first()

    async def get_by_code(self, code: str) -> Optional[Department]:
        result = await self.db.execute(select(Department).where(Department.code == code))
        return result.scalars().first()

    async def create(self, dept: Department) -> Department:
        self.db.add(dept)
        await self.db.flush()
        await self.db.refresh(dept)
        return dept
