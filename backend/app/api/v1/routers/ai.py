from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.services.ai_service import AIService
from app.db.repositories.department_repo import DepartmentRepository

router = APIRouter(prefix="/ai", tags=["AI Engine"])

class ClassifyRequest(BaseModel):
    text: str = Field(..., example="Water leakage and supply cut in Sector 4 colony.")
    language: str = Field("en", example="en")

class ClassifyResponse(BaseModel):
    department_id: Optional[str] = None
    department_code: str
    department_name: str
    confidence_score: float
    reasoning: str
    keywords: List[str] = []

class GenerateDraftRequest(BaseModel):
    raw_text: str = Field(..., example="Potholes on main highway near toll plaza.")
    department_name: str = Field(..., example="Ministry of Road Transport and Highways")
    citizen_name: Optional[str] = Field("Citizen", example="Anil Sharma")

class DraftResponse(BaseModel):
    formal_draft: str

@router.post("/classify", response_model=ClassifyResponse)
async def classify_complaint(body: ClassifyRequest, db: AsyncSession = Depends(get_db)):
    ai_service = AIService(db)
    result = await ai_service.classify_grievance(body.text, language=body.language)
    return ClassifyResponse(**result)

@router.post("/generate-draft", response_model=DraftResponse)
async def generate_draft(body: GenerateDraftRequest, db: AsyncSession = Depends(get_db)):
    ai_service = AIService(db)
    draft = await ai_service.generate_draft(body.raw_text, body.department_name, body.citizen_name)
    return DraftResponse(formal_draft=draft)

@router.get("/departments")
async def list_departments(db: AsyncSession = Depends(get_db)):
    repo = DepartmentRepository(db)
    departments = await repo.get_all()
    return departments
