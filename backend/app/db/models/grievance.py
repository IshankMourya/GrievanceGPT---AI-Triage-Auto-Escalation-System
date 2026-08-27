import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, ForeignKey, Integer, Date
from sqlalchemy.orm import relationship
from app.db.base import Base

class Grievance(Base):
    __tablename__ = "grievances"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    registration_number = Column(String(50), unique=True, nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True, index=True)
    
    subject = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    formal_draft = Column(Text, nullable=True)
    status = Column(String(20), default="Pending", index=True)  # Pending, Assigned, In Progress, Resolved, Escalated
    language = Column(String(5), default="en")
    
    filed_date = Column(DateTime, default=datetime.utcnow)
    expected_resolution_date = Column(DateTime, nullable=False)
    resolved_date = Column(DateTime, nullable=True)
    escalated_date = Column(DateTime, nullable=True)
    escalation_reason = Column(Text, nullable=True)
    escalation_letter = Column(Text, nullable=True)
    
    internal_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="grievances")
    department = relationship("Department", back_populates="grievances")
    attachments = relationship("Attachment", back_populates="grievance", cascade="all, delete-orphan")
    history = relationship("GrievanceStatusHistory", back_populates="grievance", cascade="all, delete-orphan")


class Attachment(Base):
    __tablename__ = "attachments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    grievance_id = Column(String(36), ForeignKey("grievances.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=False)
    file_type = Column(String(50), nullable=True)
    file_size = Column(Integer, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    grievance = relationship("Grievance", back_populates="attachments")


class GrievanceStatusHistory(Base):
    __tablename__ = "grievance_status_history"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    grievance_id = Column(String(36), ForeignKey("grievances.id", ondelete="CASCADE"), nullable=False)
    old_status = Column(String(20), nullable=True)
    new_status = Column(String(20), nullable=False)
    changed_by = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    changed_at = Column(DateTime, default=datetime.utcnow)

    grievance = relationship("Grievance", back_populates="history")
