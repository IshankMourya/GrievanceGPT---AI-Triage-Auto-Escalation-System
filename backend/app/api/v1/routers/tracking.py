from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.services.grievance_service import GrievanceService
from app.api.v1.routers.grievances import GrievanceDetailResponse

router = APIRouter(prefix="/tracking", tags=["Public Tracking"])

@router.get("/track", response_model=GrievanceDetailResponse)
async def track_grievance_public(
    registration_number: str = Query(..., example="CPGRAMS-2026-123456"),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    return await service.track_grievance(registration_number)
