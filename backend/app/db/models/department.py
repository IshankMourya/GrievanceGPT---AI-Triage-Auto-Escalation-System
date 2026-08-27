import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text
from sqlalchemy.orm import relationship
from app.db.base import Base

class Department(Base):
    __tablename__ = "departments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name_en = Column(String(255), nullable=False)
    name_hi = Column(String(255), nullable=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    category = Column(String(100), nullable=True)
    nodal_officer_name = Column(String(100), nullable=True)
    nodal_officer_email = Column(String(255), nullable=True)
    appellate_authority_email = Column(String(255), nullable=True)
    keywords = Column(Text, nullable=True)  # Comma separated list of matching keywords
    created_at = Column(DateTime, default=datetime.utcnow)

    grievances = relationship("Grievance", back_populates="department")
