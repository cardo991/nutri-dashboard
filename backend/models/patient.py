from sqlalchemy import Column, Integer, String, DateTime, func
from database import Base


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    age = Column(Integer)
    sex = Column(String(20), default="Masculino")
    activity_level = Column(String(50), default="Recreacional")
    goal = Column(String(100))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
