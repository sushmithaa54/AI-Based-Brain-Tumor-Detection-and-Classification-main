
from fastapi import APIRouter, Query, Depends
from app.core.db import db
from app.core.auth import get_current_user_id

router = APIRouter(prefix="/history", tags=["History"])

@router.get("")
@router.get("/")
async def get_history(
    user_id: int,
    patient_id: int | None = Query(None),
    current_user_id: int = Depends(get_current_user_id)
):
    # ✅ Validate that current user can only access their own data
    if user_id != current_user_id:
        return []

    if patient_id:
        # Get history for a specific patient
        query = """
            SELECT i.id, i.filename, i.prediction, i.confidence, i.uploaded_at, i.tumor_category,
                   p.first_name, p.last_name
            FROM images i
            LEFT JOIN patients p ON i.patient_id = p.id
            WHERE i.user_id = $1 AND i.patient_id = $2
            ORDER BY i.uploaded_at DESC;
        """
        records = await db.pool.fetch(query, user_id, patient_id)
    else:
        # Get all history for the user
        query = """
            SELECT i.id, i.filename, i.prediction, i.confidence, i.uploaded_at, i.tumor_category,
                   p.first_name, p.last_name
            FROM images i
            LEFT JOIN patients p ON i.patient_id = p.id
            WHERE i.user_id = $1
            ORDER BY i.uploaded_at DESC;
        """
        records = await db.pool.fetch(query, user_id)
    
    return [dict(r) for r in records]
