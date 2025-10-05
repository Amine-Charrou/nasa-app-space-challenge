from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models.hexagon import HexagonData
from pydantic import BaseModel
import h3

router = APIRouter()

class HexDataResponse(BaseModel):
    h3_index: str
    lat: float
    lon: float
    lst_day: Optional[float]
    ndvi: Optional[float]
    population: Optional[float]
    heat_risk_score: Optional[float]

@router.get("/hexagons/", response_model=List[HexDataResponse])
async def get_hex_data(
    bbox: str,
    layer: str = "heat",
    limit: int = 1000,
    db: Session = Depends(get_db)
):
    """Get hexagon data for map display"""

    try:
        coords = [float(x) for x in bbox.split(',')]

        # Query hexagons (simplified - in production would use spatial query)
        hexagons = db.query(HexagonData).limit(limit).all()

        return [
            HexDataResponse(
                h3_index=hex.h3_index,
                lat=hex.lat or 0.0,
                lon=hex.lon or 0.0,
                lst_day=hex.lst_day,
                ndvi=hex.ndvi,
                population=hex.population,
                heat_risk_score=hex.heat_risk_score
            )
            for hex in hexagons
        ]

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid request: {str(e)}")

@router.get("/hotspots/")
async def get_hotspots(
    bbox: str,
    metric: str = "heat_risk_score",
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get top priority hotspots"""

    # This would use spatial queries in production
    hotspots = db.query(HexagonData).limit(limit).all()

    return [
        {
            "h3_index": hex.h3_index,
            "lat": hex.lat,
            "lon": hex.lon,
            "score": getattr(hex, metric, 0),
            "population": hex.population,
            "lst_day": hex.lst_day,
            "ndvi": hex.ndvi
        }
        for hex in hotspots
    ]
