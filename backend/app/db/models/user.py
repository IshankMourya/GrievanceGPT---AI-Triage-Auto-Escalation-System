import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from app.db.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    mobile = Column(String(15), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    aadhaar_masked = Column(String(20), nullable=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), nullable=True, index=True)
    preferred_language = Column(String(5), default="en")
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    grievances = relationship("Grievance", back_populates="user", cascade="all, delete-orphan")
