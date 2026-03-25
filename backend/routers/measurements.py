from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models.measurement import Measurement
from models.patient import Patient
from utils.pdf_parser import parse_nutrition_pdf
from utils.insights import generate_insights
from pydantic import BaseModel
from typing import Optional, Any
from datetime import date, datetime

router = APIRouter(prefix="/measurements", tags=["measurements"])


class MeasurementResponse(BaseModel):
    id: int
    patient_id: int
    measurement_date: date
    measurement_number: Optional[int] = None
    data: Any
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


@router.post("/upload/{patient_id}")
async def upload_pdf(
    patient_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Patient).where(Patient.id == patient_id))
    patient = result.scalar_one_or_none()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="File must be a PDF")

    file_bytes = await file.read()

    try:
        parsed = parse_nutrition_pdf(file_bytes)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not parse PDF: {e}")

    # Extract date
    meas_date = date.today()
    raw_date = parsed.get("basic_info", {}).get("measurement_date")
    if raw_date:
        try:
            parts = raw_date.split("/")
            if len(parts) == 3:
                meas_date = date(int(parts[2]), int(parts[1]), int(parts[0]))
        except Exception:
            pass

    meas_number = parsed.get("basic_info", {}).get("measurement_number")

    # Update patient fields from PDF
    if parsed.get("basic_info", {}).get("age"):
        patient.age = int(parsed["basic_info"]["age"])
    if parsed.get("classifications", {}).get("sex"):
        patient.sex = parsed["classifications"]["sex"]
    if parsed.get("classifications", {}).get("activity"):
        patient.activity_level = parsed["classifications"]["activity"]

    measurement = Measurement(
        patient_id=patient_id,
        measurement_date=meas_date,
        measurement_number=meas_number,
        data=parsed,
    )
    db.add(measurement)
    await db.commit()
    await db.refresh(measurement)
    return measurement


@router.get("/patient/{patient_id}", response_model=list[MeasurementResponse])
async def get_patient_measurements(patient_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Measurement)
        .where(Measurement.patient_id == patient_id)
        .order_by(Measurement.measurement_date.asc())
    )
    return result.scalars().all()


@router.get("/{measurement_id}", response_model=MeasurementResponse)
async def get_measurement(measurement_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Measurement).where(Measurement.id == measurement_id))
    m = result.scalar_one_or_none()
    if not m:
        raise HTTPException(status_code=404, detail="Measurement not found")
    return m


@router.get("/insights/{patient_id}")
async def get_insights(patient_id: int, db: AsyncSession = Depends(get_db)):
    """Generate insights for the latest measurement of a patient."""
    # Get patient (for goal)
    p_result = await db.execute(select(Patient).where(Patient.id == patient_id))
    patient = p_result.scalar_one_or_none()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Get all measurements ordered by date
    m_result = await db.execute(
        select(Measurement)
        .where(Measurement.patient_id == patient_id)
        .order_by(Measurement.measurement_date.asc())
    )
    measurements = m_result.scalars().all()
    if not measurements:
        return []

    latest = measurements[-1]
    prev = measurements[-2] if len(measurements) >= 2 else None

    insights = generate_insights(
        data=latest.data,
        goal=patient.goal,
        prev_data=prev.data if prev else None,
    )
    return insights


@router.delete("/{measurement_id}")
async def delete_measurement(measurement_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Measurement).where(Measurement.id == measurement_id))
    m = result.scalar_one_or_none()
    if not m:
        raise HTTPException(status_code=404, detail="Measurement not found")
    await db.delete(m)
    await db.commit()
    return {"ok": True}
