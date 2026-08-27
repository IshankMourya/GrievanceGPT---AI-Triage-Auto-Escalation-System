from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.services.auth_service import AuthService
from app.core.dependencies import get_current_user
from app.db.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])

class RegisterRequest(BaseModel):
    mobile: str = Field(..., json_schema_extra={"example": "9876543210"})
    password: str = Field(..., min_length=6, json_schema_extra={"example": "Pass@1234"})
    name: str = Field(..., json_schema_extra={"example": "Rajesh Kumar"})
    email: Optional[str] = Field(None, json_schema_extra={"example": "rajesh@example.com"})
    aadhaar: Optional[str] = Field(None, json_schema_extra={"example": "1234-5678-9012"})

class LoginRequest(BaseModel):
    mobile: str = Field(..., json_schema_extra={"example": "9876543210 or admin@grievancegpt.gov.in"})
    password: str = Field(..., json_schema_extra={"example": "Pass@1234"})

class SendOTPRequest(BaseModel):
    mobile: str = Field(..., json_schema_extra={"example": "9876543210"})

class VerifyOTPRequest(BaseModel):
    mobile: str = Field(..., json_schema_extra={"example": "9876543210"})
    otp: str = Field(..., json_schema_extra={"example": "123456"})

class UserResponse(BaseModel):
    id: str
    mobile: str
    name: str
    email: Optional[str] = None
    aadhaar_masked: Optional[str] = None
    is_admin: bool
    preferred_language: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    user = await auth_service.register_user(
        mobile=body.mobile,
        password=body.password,
        name=body.name,
        email=body.email,
        aadhaar=body.aadhaar
    )
    return UserResponse(
        id=user.id,
        mobile=user.mobile,
        name=user.name,
        email=user.email,
        aadhaar_masked=user.aadhaar_masked,
        is_admin=user.is_admin,
        preferred_language=user.preferred_language
    )

@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    user, access_token, refresh_token = await auth_service.authenticate_user(body.mobile, body.password)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse(
            id=user.id,
            mobile=user.mobile,
            name=user.name,
            email=user.email,
            aadhaar_masked=user.aadhaar_masked,
            is_admin=user.is_admin,
            preferred_language=user.preferred_language
        )
    )

@router.post("/send-otp")
async def send_otp(body: SendOTPRequest, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    otp = await auth_service.send_otp(body.mobile)
    return {"message": "OTP sent successfully.", "mock_otp": otp}

@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(body: VerifyOTPRequest, db: AsyncSession = Depends(get_db)):
    auth_service = AuthService(db)
    user, access_token, refresh_token = await auth_service.verify_otp_and_login(body.mobile, body.otp)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse(
            id=user.id,
            mobile=user.mobile,
            name=user.name,
            email=user.email,
            aadhaar_masked=user.aadhaar_masked,
            is_admin=user.is_admin,
            preferred_language=user.preferred_language
        )
    )

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=current_user.id,
        mobile=current_user.mobile,
        name=current_user.name,
        email=current_user.email,
        aadhaar_masked=current_user.aadhaar_masked,
        is_admin=current_user.is_admin,
        preferred_language=current_user.preferred_language
    )
