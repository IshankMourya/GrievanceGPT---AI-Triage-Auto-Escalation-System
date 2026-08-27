from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.dependencies import get_current_admin_user
from app.services.grievance_service import GrievanceService
from app.services.escalation_service import EscalationService
from app.api.v1.routers.grievances import GrievanceDetailResponse
from app.db.models.user import User

router = APIRouter(prefix="/admin", tags=["Admin Portal"])

class UpdateStatusRequest(BaseModel):
    status: str = Field(..., example="In Progress")
    notes: Optional[str] = Field(None, example="Assigned nodal officer Ramesh Kumar to investigate.")

class DashboardMetricsResponse(BaseModel):
    total_grievances: int
    pending_count: int
    in_progress_count: int
    resolved_count: int
    escalated_count: int
    resolution_rate: str

@router.get("/grievances", response_model=List[GrievanceDetailResponse])
async def list_all_grievances(
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    return await service.grievance_repo.get_all(status=status_filter)

@router.put("/grievances/{grievance_id}/status", response_model=GrievanceDetailResponse)
async def update_grievance_status(
    grievance_id: str,
    body: UpdateStatusRequest,
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    updated = await service.update_status(
        grievance_id=grievance_id,
        new_status=body.status,
        changed_by=f"Admin ({current_user.name})",
        notes=body.notes
    )
    return updated

@router.post("/trigger-escalation-check")
async def trigger_escalation_check(
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    service = EscalationService(db)
    escalated = await service.check_and_escalate_overdue_grievances(threshold_days=14)
    return {"message": f"Escalation check completed. Escalated {len(escalated)} grievances."}

@router.get("/metrics", response_model=DashboardMetricsResponse)
async def get_dashboard_metrics(
    current_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    all_g = await service.grievance_repo.get_all()
    total = len(all_g)
    pending = sum(1 for g in all_g if g.status == "Pending")
    in_prog = sum(1 for g in all_g if g.status == "In Progress")
    resolved = sum(1 for g in all_g if g.status == "Resolved")
    escalated = sum(1 for g in all_g if g.status == "Escalated")
    
    rate = f"{(resolved / total * 100):.1f}%" if total > 0 else "0.0%"
    return DashboardMetricsResponse(
        total_grievances=total,
        pending_count=pending,
        in_progress_count=in_prog,
        resolved_count=resolved,
        escalated_count=escalated,
        resolution_rate=rate
    )
