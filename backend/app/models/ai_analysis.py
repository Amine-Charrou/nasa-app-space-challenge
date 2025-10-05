from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, JSON, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class AIAnalysisResult(Base):
    """Store AI model analysis results for hexagons"""
    __tablename__ = "ai_analysis_results"

    id = Column(Integer, primary_key=True)
    h3_index = Column(String, index=True, nullable=False)

    # AI Model Results
    uhi_intensity = Column(Float)           # Urban Heat Island intensity (0-1)
    severity_level = Column(Integer)        # Severity classification (0-4)
    is_hotspot = Column(Boolean, default=False)
    temperature_anomaly = Column(Float)     # Temperature deviation from mean
    vegetation_deficit = Column(Float)      # Vegetation coverage deficit
    urban_density = Column(Float)           # Urban feature density from AI
    ai_confidence = Column(Float)           # Model confidence score (0-1)

    # Model Attribution
    models_used = Column(JSON)              # List of AI model names used
    analysis_date = Column(DateTime, default=datetime.utcnow)
    data_sources = Column(JSON)             # Data sources (HLS, MODIS, etc.)

    # Processing metadata
    processing_time_seconds = Column(Float)
    model_versions = Column(JSON)           # Model version information

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class AIRecommendation(Base):
    """AI-generated intervention recommendations"""
    __tablename__ = "ai_recommendations"

    id = Column(Integer, primary_key=True)
    h3_index = Column(String, index=True, nullable=False)

    # Recommendation Details
    type = Column(String)  # heat_relief_urgent, green_infrastructure, health_facility
    priority_score = Column(Float)
    title = Column(String)
    description = Column(Text)
    intervention = Column(Text)

    # Implementation Details
    department = Column(String)
    timeline = Column(String)
    estimated_cost = Column(String)
    expected_impact = Column(Text)

    # AI Attribution
    ai_confidence = Column(Float)
    model_reasoning = Column(JSON)          # AI model reasoning/features

    # Status & Workflow
    status = Column(String, default="proposed")  # proposed, approved, rejected, in_progress, completed

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    approved_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class AnalysisSession(Base):
    """Track analysis sessions for monitoring and billing"""
    __tablename__ = "analysis_sessions"

    id = Column(Integer, primary_key=True)
    session_id = Column(String, unique=True, index=True)

    # Request details
    bbox = Column(String)                   # Bounding box analyzed
    analysis_type = Column(String)          # comprehensive, heat_only, etc.
    h3_resolution = Column(Integer)

    # Results summary
    hexagons_processed = Column(Integer)
    hotspots_detected = Column(Integer)
    recommendations_generated = Column(Integer)
    avg_uhi_intensity = Column(Float)

    # Performance metrics
    total_processing_time = Column(Float)
    data_fetch_time = Column(Float)
    ai_inference_time = Column(Float)

    # Status
    status = Column(String)                 # running, completed, failed
    error_message = Column(Text, nullable=True)

    # Timestamps
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)