from typing import Optional, List, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.services.grievance_service import GrievanceService
from app.services.escalation_service import EscalationService
from app.core.dependencies import get_current_user
from app.db.models.user import User

router = APIRouter(prefix="/grievances", tags=["Grievances"])

class CreateGrievanceRequest(BaseModel):
    subject: str = Field(..., example="Train delay and untidy coaches on Train 12301")
    description: str = Field(..., example="The train was delayed by over 4 hours and the water supply in B2 coach was not working.")
    department_id: Optional[str] = Field(None, example="dept-uuid")
    language: str = Field("en", example="en")
    attachments: Optional[List[Dict[str, Any]]] = None

class DepartmentResponse(BaseModel):
    id: str
    name_en: str
    name_hi: Optional[str] = None
    code: str

class AttachmentResponse(BaseModel):
    id: str
    file_name: str
    file_url: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None

class HistoryResponse(BaseModel):
    id: str
    old_status: Optional[str] = None
    new_status: str
    changed_by: Optional[str] = None
    notes: Optional[str] = None
    changed_at: datetime

class GrievanceDetailResponse(BaseModel):
    id: str
    registration_number: str
    user_id: str
    department_id: Optional[str] = None
    department: Optional[DepartmentResponse] = None
    subject: str
    description: str
    formal_draft: Optional[str] = None
    status: str
    language: str
    filed_date: datetime
    expected_resolution_date: datetime
    resolved_date: Optional[datetime] = None
    escalated_date: Optional[datetime] = None
    escalation_reason: Optional[str] = None
    escalation_letter: Optional[str] = None
    attachments: List[AttachmentResponse] = []
    history: List[HistoryResponse] = []

class EscalateRequest(BaseModel):
    reason: str = Field(..., example="No status update received after 14 days.")

@router.post("", response_model=GrievanceDetailResponse, status_code=status.HTTP_201_CREATED)
async def file_grievance(
    body: CreateGrievanceRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    grievance = await service.create_grievance(
        user_id=current_user.id,
        subject=body.subject,
        description=body.description,
        department_id=body.department_id,
        language=body.language,
        attachments=body.attachments
    )
    return grievance

@router.get("/my", response_model=List[GrievanceDetailResponse])
async def get_my_grievances(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    return await service.grievance_repo.get_by_user(current_user.id)

@router.get("/{grievance_id}", response_model=GrievanceDetailResponse)
async def get_grievance_by_id(
    grievance_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = GrievanceService(db)
    grievance = await service.grievance_repo.get_by_id(grievance_id)
    if not grievance:
        raise HTTPException(status_code=404, detail="Grievance not found.")
    return grievance

@router.post("/{grievance_id}/escalate", response_model=GrievanceDetailResponse)
async def escalate_grievance(
    grievance_id: str,
    body: EscalateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    escalation_service = EscalationService(db)
    try:
        updated = await escalation_service.manual_escalate(grievance_id, body.reason)
        return updated
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
