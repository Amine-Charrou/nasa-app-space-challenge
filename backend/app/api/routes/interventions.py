from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.hexagon import Intervention
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class InterventionResponse(BaseModel):
    id: int
    h3_index: str
    type: str
    title: str
    description: str
    priority_score: float
    status: str
    department: str
    timeline: str

@router.get("/interventions/", response_model=List[InterventionResponse])
async def get_interventions(
    status: str = "all",
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get intervention recommendations"""

    query = db.query(Intervention)

    if status != "all":
        query = query.filter(Intervention.status == status)

    interventions = query.limit(limit).all()

    return [
        InterventionResponse(
            id=intervention.id,
            h3_index=intervention.h3_index,
            type=intervention.type,
            title=intervention.title,
            description=intervention.description,
            priority_score=intervention.priority_score or 0.0,
            status=intervention.status,
            department=intervention.department or "",
            timeline=intervention.timeline or ""
        )
        for intervention in interventions
    ]

@router.post("/interventions/{intervention_id}/approve")
async def approve_intervention(
    intervention_id: int,
    db: Session = Depends(get_db)
):
    """Approve an intervention for implementation"""

    intervention = db.query(Intervention).filter(Intervention.id == intervention_id).first()

    if not intervention:
        raise HTTPException(status_code=404, detail="Intervention not found")

    intervention.status = "approved"
    intervention.approved_at = datetime.utcnow()

    db.commit()

    return {"message": "Intervention approved successfully"}