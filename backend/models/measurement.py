from sqlalchemy import Column, Integer, ForeignKey, DateTime, JSON, Date, func
from database import Base


class Measurement(Base):
    __tablename__ = "measurements"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id", ondelete="CASCADE"), nullable=False)
    measurement_date = Column(Date, nullable=False)
    measurement_number = Column(Integer)
    data = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
