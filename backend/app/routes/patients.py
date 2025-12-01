
from fastapi import Depends
from app.core.auth import get_current_user

from app.core.auth import get_current_user_id
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, datetime
from app.core.db import db

router = APIRouter(prefix="/patients", tags=["Patients"])

# ----------- Schemas -----------
class PatientCreate(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None

class PatientUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None

class PatientResponse(BaseModel):
    id: int
    user_id: int
    first_name: str
    last_name: str
    date_of_birth: Optional[date]
    gender: Optional[str]
    phone: Optional[str]
    address: Optional[str]
    medical_history: Optional[str]
    emergency_contact_name: Optional[str]
    emergency_contact_phone: Optional[str]
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

# ----------- Routes -----------
@router.post("/", response_model=PatientResponse)
async def create_patient(patient: PatientCreate, user_id: int = Depends(get_current_user_id)
):
    """Create a new patient"""
    query = """
        INSERT INTO patients (user_id, first_name, last_name, date_of_birth, gender, 
                            phone, address, medical_history, emergency_contact_name, 
                            emergency_contact_phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id, user_id, first_name, last_name, date_of_birth, gender, 
                  phone, address, medical_history, emergency_contact_name, 
                  emergency_contact_phone, created_at, updated_at;
    """
    new_patient = await db.pool.fetchrow(
        query, user_id, patient.first_name, patient.last_name, 
        patient.date_of_birth, patient.gender, patient.phone, 
        patient.address, patient.medical_history, patient.emergency_contact_name, 
        patient.emergency_contact_phone
    )
    return dict(new_patient)

@router.get("/", response_model=list[PatientResponse])
async def get_patients(user_id: int = Depends(get_current_user_id)
, limit: int = 50, offset: int = 0):
    """Get all patients for a user with pagination"""
    query = """
        SELECT id, user_id, first_name, last_name, date_of_birth, gender, 
               phone, address, medical_history, emergency_contact_name, 
               emergency_contact_phone, created_at, updated_at
        FROM patients
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3;
    """
    patients = await db.pool.fetch(query, user_id, limit, offset)
    return [dict(p) for p in patients]

@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(
    patient_id: int,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific patient by ID"""
    user_id = current_user["id"]

    query = """
        SELECT id, user_id, first_name, last_name, date_of_birth, gender,
               phone, address, medical_history, emergency_contact_name,
               emergency_contact_phone, created_at, updated_at
        FROM patients
        WHERE id = $1 AND user_id = $2;
    """
    patient = await db.pool.fetchrow(query, patient_id, user_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return dict(patient)


@router.put("/{patient_id}", response_model=PatientResponse)
async def update_patient(patient_id: int, patient_update: PatientUpdate, user_id: int = Depends(get_current_user_id)
):
    """Update a patient's details"""
    # First check if patient exists and belongs to user
    exists = await db.pool.fetchrow(
        "SELECT id FROM patients WHERE id = $1 AND user_id = $2", 
        patient_id, user_id
    )
    if not exists:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Build dynamic update query
    update_fields = []
    values = []
    param_count = 1
    
    if patient_update.first_name is not None:
        update_fields.append(f"first_name = ${param_count}")
        values.append(patient_update.first_name)
        param_count += 1
    
    if patient_update.last_name is not None:
        update_fields.append(f"last_name = ${param_count}")
        values.append(patient_update.last_name)
        param_count += 1
    
    if patient_update.date_of_birth is not None:
        update_fields.append(f"date_of_birth = ${param_count}")
        values.append(patient_update.date_of_birth)
        param_count += 1
    
    if patient_update.gender is not None:
        update_fields.append(f"gender = ${param_count}")
        values.append(patient_update.gender)
        param_count += 1
    
    if patient_update.phone is not None:
        update_fields.append(f"phone = ${param_count}")
        values.append(patient_update.phone)
        param_count += 1
    
    if patient_update.address is not None:
        update_fields.append(f"address = ${param_count}")
        values.append(patient_update.address)
        param_count += 1
    
    if patient_update.medical_history is not None:
        update_fields.append(f"medical_history = ${param_count}")
        values.append(patient_update.medical_history)
        param_count += 1
    
    if patient_update.emergency_contact_name is not None:
        update_fields.append(f"emergency_contact_name = ${param_count}")
        values.append(patient_update.emergency_contact_name)
        param_count += 1
    
    if patient_update.emergency_contact_phone is not None:
        update_fields.append(f"emergency_contact_phone = ${param_count}")
        values.append(patient_update.emergency_contact_phone)
        param_count += 1
    
    if not update_fields:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    # Add updated_at timestamp
    update_fields.append(f"updated_at = CURRENT_TIMESTAMP")
    
    # Add WHERE clause parameters
    values.extend([patient_id, user_id])
    
    query = f"""
        UPDATE patients 
        SET {', '.join(update_fields)}
        WHERE id = ${param_count} AND user_id = ${param_count + 1}
        RETURNING id, user_id, first_name, last_name, date_of_birth, gender, 
                  phone, address, medical_history, emergency_contact_name, 
                  emergency_contact_phone, created_at, updated_at;
    """
    
    updated_patient = await db.pool.fetchrow(query, *values)
    return dict(updated_patient)

@router.delete("/{patient_id}")
async def delete_patient(patient_id: int, user_id: int = Depends(get_current_user_id)
):
    """Delete a patient"""
    query = "DELETE FROM patients WHERE id = $1 AND user_id = $2 RETURNING id;"
    deleted = await db.pool.fetchrow(query, patient_id, user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient deleted successfully", "patient_id": deleted["id"]}

@router.get("/{patient_id}/images")
async def get_patient_images(patient_id: int, user_id: int = Depends(get_current_user_id)
, limit: int = 10):
    """Get all images/predictions for a specific patient"""
    # First verify patient belongs to user
    patient = await db.pool.fetchrow(
        "SELECT id FROM patients WHERE id = $1 AND user_id = $2", 
        patient_id, user_id
    )
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    query = """
        SELECT id, filename, prediction, confidence, uploaded_at
        FROM images
        WHERE patient_id = $1 AND user_id = $2
        ORDER BY uploaded_at DESC
        LIMIT $3;
    """
    images = await db.pool.fetch(query, patient_id, user_id, limit)
    return [dict(img) for img in images] 