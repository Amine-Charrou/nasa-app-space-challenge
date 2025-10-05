from sqlalchemy import Column, String, Float, Integer, DateTime, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base
from geoalchemy2 import Geometry
from datetime import datetime

Base = declarative_base()

class HexagonData(Base):
    __tablename__ = "hexagons"

    h3_index = Column(String, primary_key=True)
    resolution = Column(Integer, default=9)

    # Coordinates
    lat = Column(Float)
    lon = Column(Float)

    # NASA Data
    lst_day = Column(Float)      # Land Surface Temperature Day (Celsius)
    lst_night = Column(Float)    # Land Surface Temperature Night (Celsius)
    ndvi = Column(Float)         # Normalized Difference Vegetation Index

    # WorldPop Data
    population = Column(Float)   # Population count
    pop_density = Column(Float)  # People per km²

    # Computed Scores (Traditional)
    heat_risk_score = Column(Float)
    green_deficit_score = Column(Float)
    health_priority_score = Column(Float)

    # Geometry (using PostGIS)
    geometry = Column(Geometry('POLYGON', srid=4326))
    centroid = Column(Geometry('POINT', srid=4326))

    # Metadata
    data_sources = Column(JSON)  # List of data sources used
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Intervention(Base):
    __tablename__ = "interventions"

    id = Column(Integer, primary_key=True)
    h3_index = Column(String, index=True, nullable=False)

    # Intervention Details
    type = Column(String)  # 'heat_relief', 'green_space', 'health_facility'
    title = Column(String)
    description = Column(String)

    # Priority & Impact
    priority_score = Column(Float)
    estimated_beneficiaries = Column(Integer)
    estimated_cost = Column(String)
    expected_impact = Column(String)

    # Implementation
    department = Column(String)
    timeline = Column(String)
    status = Column(String, default='proposed')  # proposed, approved, in_progress, completed

    # Approval workflow
    created_at = Column(DateTime, default=datetime.utcnow)
    approved_at = Column(DateTime, nullable=True)
    approved_by = Column(String, nullable=True)

    # Comments and notes
    notes = Column(String, nullable=True)
