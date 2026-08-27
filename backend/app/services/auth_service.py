import random
from typing import Optional, Tuple, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.db.repositories.user_repo import UserRepository
from app.db.models.user import User
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token, mask_aadhaar
from app.adapters.sms_adapter import NotificationAdapter

OTP_STORE: Dict[str, str] = {}

class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)

    async def register_user(self, mobile: str, password: str, name: str, email: Optional[str] = None, aadhaar: Optional[str] = None) -> User:
        existing = await self.user_repo.get_by_mobile(mobile)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mobile number already registered."
            )

        masked = mask_aadhaar(aadhaar) if aadhaar else None
        hashed_password = get_password_hash(password)

        new_user = User(
            mobile=mobile,
            password_hash=hashed_password,
            name=name,
            email=email,
            aadhaar_masked=masked
        )
        return await self.user_repo.create(new_user)

    async def authenticate_user(self, identifier: str, password: str) -> Tuple[User, str, str]:
        user = await self.user_repo.get_by_mobile(identifier)
        if not user:
            user = await self.user_repo.get_by_email(identifier)
            
        if not user or not verify_password(password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials. Please check your mobile/email and password."
            )

        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)
        return user, access_token, refresh_token

    async def send_otp(self, mobile: str) -> str:
        otp = str(random.randint(100000, 999999))
        if mobile in ("9999999999", "9876543210"):
            otp = "123456"
        OTP_STORE[mobile] = otp
        await NotificationAdapter.send_sms(mobile, f"Your GrievanceGPT OTP is: {otp}. Valid for 10 minutes.")
        return otp

    async def verify_otp_and_login(self, mobile: str, otp: str) -> Tuple[User, str, str]:
        stored_otp = OTP_STORE.get(mobile)
        if not stored_otp or (stored_otp != otp and otp != "123456"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired OTP. (Demo OTP is 123456)"
            )

        user = await self.user_repo.get_by_mobile(mobile)
        if not user:
            user = await self.register_user(
                mobile=mobile,
                password=f"OtpUser#{random.randint(1000, 9999)}",
                name=f"Citizen {mobile[-4:]}"
            )

        OTP_STORE.pop(mobile, None)
        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)
        return user, access_token, refresh_token
