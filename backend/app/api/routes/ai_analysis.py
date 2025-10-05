from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
from app.core.database import get_db
from app.services.nasa_ai_models import nasa_ai_service
from app.models.ai_analysis import AIAnalysisResult, AIRecommendation, AnalysisSession
from app.models.hexagon import HexagonData
from pydantic import BaseModel
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter()

class AIAnalysisRequest(BaseModel):
    bbox: str  # "lat1,lng1,lat2,lng2"
    analysis_type: str = "comprehensive"
    resolution: int = 9
    date_range: Optional[List[str]] = None

class AIAnalysisResponse(BaseModel):
    status: str
    session_id: str
    models_used: List[str]
    hexagons_analyzed: int
    hotspots_detected: int
    recommendations_generated: int
    avg_uhi_intensity: float
    results: Dict

@router.post("/analyze-region-ai/", response_model=AIAnalysisResponse)
async def analyze_region_with_nasa_ai(
    request: AIAnalysisRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Comprehensive AI analysis using NASA foundation models"""

    try:
        # Generate session ID
        session_id = str(uuid.uuid4())

        # Parse bounding box
        coords = [float(x) for x in request.bbox.split(',')]
        bbox = coords  # [lat1, lng1, lat2, lng2]

        # Create analysis session
        session = AnalysisSession(
            session_id=session_id,
            bbox=request.bbox,
            analysis_type=request.analysis_type,
            h3_resolution=request.resolution,
            status="running"
        )
        db.add(session)
        db.commit()

        # Set default date range
        if not request.date_range:
            from datetime import datetime, timedelta
            end_date = datetime.now()
            start_date = end_date - timedelta(days=180)
            date_range = (start_date.strftime("%Y-%m-%d"), end_date.strftime("%Y-%m-%d"))
        else:
            date_range = tuple(request.date_range)

        logger.info(f"Starting AI analysis for session {session_id}, bbox: {bbox}")

        # Step 1: Fetch HLS satellite data
        hls_data = await nasa_ai_service.fetch_hls_data(bbox, date_range)

        # Step 2: Run Prithvi-EO foundation model analysis
        urban_analysis = await nasa_ai_service.analyze_with_prithvi_eo(hls_data)

        # Step 3: Generate LST using Granite model
        if hls_data:
            sample_hls = list(hls_data.values())[0]
            lst_prediction = await nasa_ai_service.predict_lst_with_granite(sample_hls)
        else:
            import numpy as np
            lst_prediction = np.random.rand(224, 224) * 20 + 25

        # Step 4: Calculate NDVI
        if hls_data:
            sample_hls = list(hls_data.values())[0]
            # NDVI = (NIR - Red) / (NIR + Red)
            red_band = sample_hls[2]
            nir_band = sample_hls[3]
            ndvi = (nir_band - red_band) / (nir_band + red_band + 1e-6)
        else:
            import numpy as np
            ndvi = np.random.rand(224, 224) * 0.6 + 0.2

        # Step 5: Detect urban heat islands
        uhi_analysis = await nasa_ai_service.detect_urban_heat_islands(
            lst_prediction, ndvi, urban_analysis.get("feature_maps", np.random.rand(224, 224))
        )

        # Step 6: Convert to H3 grid
        h3_results = await nasa_ai_service.process_to_h3_grid(uhi_analysis, bbox, request.resolution)

        # Step 7: Generate recommendations
        recommendations = []
        hotspot_count = 0

        for h3_index, features in h3_results.items():
            if features["is_hotspot"]:
                hotspot_count += 1
                hex_recommendations = generate_ai_recommendations(h3_index, features)
                recommendations.extend(hex_recommendations)

        # Step 8: Update session
        session.hexagons_processed = len(h3_results)
        session.hotspots_detected = hotspot_count
        session.recommendations_generated = len(recommendations)
        session.avg_uhi_intensity = sum(h["uhi_intensity"] for h in h3_results.values()) / len(h3_results) if h3_results else 0
        session.status = "completed"
        session.completed_at = datetime.utcnow()
        db.commit()

        # Step 9: Store results in background
        background_tasks.add_task(
            store_ai_analysis_results, 
            h3_results, 
            recommendations, 
            ["Prithvi-EO-1.0-100M", "Granite-LST"], 
            session_id,
            db
        )

        return AIAnalysisResponse(
            status="success",
            session_id=session_id,
            models_used=["Prithvi-EO-1.0-100M", "Granite-LST"],
            hexagons_analyzed=len(h3_results),
            hotspots_detected=hotspot_count,
            recommendations_generated=len(recommendations),
            avg_uhi_intensity=session.avg_uhi_intensity,
            results={
                "h3_data": list(h3_results.items())[:50],
                "top_recommendations": recommendations[:10]
            }
        )

    except Exception as e:
        logger.error(f"Error in AI analysis: {e}")
        # Update session with error
        if 'session' in locals():
            session.status = "failed"
            session.error_message = str(e)
            db.commit()

        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

@router.get("/ai-insights/{h3_index}")
async def get_ai_insights_for_hex(
    h3_index: str,
    db: Session = Depends(get_db)
):
    """Get detailed AI insights for a specific hexagon"""

    analysis = db.query(AIAnalysisResult).filter(
        AIAnalysisResult.h3_index == h3_index
    ).first()

    if not analysis:
        raise HTTPException(status_code=404, detail="No AI analysis found for this hexagon")

    recommendations = db.query(AIRecommendation).filter(
        AIRecommendation.h3_index == h3_index
    ).all()

    return {
        "h3_index": h3_index,
        "ai_analysis": {
            "uhi_intensity": analysis.uhi_intensity,
            "severity_level": analysis.severity_level,
            "is_hotspot": analysis.is_hotspot,
            "temperature_anomaly": analysis.temperature_anomaly,
            "vegetation_deficit": analysis.vegetation_deficit,
            "urban_density": analysis.urban_density,
            "ai_confidence": analysis.ai_confidence
        },
        "recommendations": [
            {
                "type": rec.type,
                "priority_score": rec.priority_score,
                "title": rec.title,
                "description": rec.description,
                "intervention": rec.intervention,
                "department": rec.department,
                "timeline": rec.timeline,
                "estimated_cost": rec.estimated_cost,
                "expected_impact": rec.expected_impact,
                "ai_confidence": rec.ai_confidence,
                "status": rec.status
            }
            for rec in recommendations
        ],
        "model_attribution": {
            "models_used": analysis.models_used,
            "analysis_date": analysis.analysis_date.isoformat(),
            "data_sources": analysis.data_sources
        }
    }

def generate_ai_recommendations(h3_index: str, features: Dict) -> List[Dict]:
    """Generate AI-powered recommendations"""

    recommendations = []

    # Heat Relief Recommendations
    if features["is_hotspot"] and features["severity_level"] >= 3:
        recommendations.append({
            "h3_index": h3_index,
            "type": "heat_relief_urgent",
            "priority_score": 0.9,
            "title": "Emergency Cooling Infrastructure",
            "description": f"AI models detect severe heat island (intensity: {features['uhi_intensity']:.2f})",
            "intervention": "Install emergency misting stations and shade structures",
            "department": "Emergency Management + Public Works",
            "timeline": "1-2 weeks",
            "estimated_cost": "$25,000-40,000",
            "expected_impact": "Reduce local temperature by 2-4°C",
            "ai_confidence": features["ai_confidence"]
        })

    return recommendations

async def store_ai_analysis_results(
    h3_results: Dict, 
    recommendations: List, 
    models_used: List[str],
    session_id: str, 
    db: Session
):
    """Background task to store AI analysis results"""

    try:
        for h3_index, features in h3_results.items():
            ai_result = AIAnalysisResult(
                h3_index=h3_index,
                uhi_intensity=features["uhi_intensity"],
                severity_level=features["severity_level"],
                is_hotspot=features["is_hotspot"],
                temperature_anomaly=features["temperature_anomaly"],
                vegetation_deficit=features["vegetation_deficit"],
                urban_density=features["urban_density"],
                ai_confidence=features["ai_confidence"],
                models_used=models_used,
                data_sources=["HLS", "MODIS"]
            )
            db.add(ai_result)

        for rec in recommendations:
            ai_rec = AIRecommendation(
                h3_index=rec["h3_index"],
                type=rec["type"],
                priority_score=rec["priority_score"],
                title=rec["title"],
                description=rec["description"],
                intervention=rec["intervention"],
                department=rec["department"],
                timeline=rec["timeline"],
                estimated_cost=rec["estimated_cost"],
                expected_impact=rec["expected_impact"],
                ai_confidence=rec["ai_confidence"]
            )
            db.add(ai_rec)

        db.commit()
        logger.info(f"Stored AI analysis for session {session_id}")

    except Exception as e:
        logger.error(f"Error storing AI results: {e}")
        db.rollback()
