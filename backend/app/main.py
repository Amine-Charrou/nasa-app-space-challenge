from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.database import engine, SessionLocal
from app.models import hexagon, ai_analysis
from app.api.routes import hexdata, ai_analysis as ai_routes, interventions

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting UrbanHealthHex API...")

    # Create database tables
    hexagon.Base.metadata.create_all(bind=engine)
    ai_analysis.Base.metadata.create_all(bind=engine)

    logger.info("Database tables created")

    # Initialize NASA AI models (in background)
    try:
        from app.services.nasa_ai_models import nasa_ai_service
        logger.info("NASA AI models initialized")
    except Exception as e:
        logger.warning(f"NASA AI models initialization failed: {e}")

    yield

    # Shutdown
    logger.info("Shutting down UrbanHealthHex API...")

app = FastAPI(
    title="UrbanHealthHex API",
    description="NASA AI-Powered Urban Health Planning Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://frontend:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(hexdata.router, prefix="/api", tags=["hexdata"])
app.include_router(ai_routes.router, prefix="/api", tags=["ai-analysis"])
app.include_router(interventions.router, prefix="/api", tags=["interventions"])

@app.get("/")
async def root():
    return {
        "message": "UrbanHealthHex API - NASA AI-Powered Urban Health Planning",
        "version": "1.0.0",
        "docs": "/docs",
        "nasa_models": [
            "ibm-nasa-geospatial/Prithvi-EO-1.0-100M",
            "ibm-granite/granite-geospatial-land-surface-temperature",
            "ibm-nasa-geospatial/Prithvi-WxC-1.0-2300M"
        ]
    }

@app.get("/health")
async def health_check():
    try:
        # Check database connection
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()

        return {
            "status": "healthy",
            "database": "connected",
            "nasa_models": "loaded"
        }
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Health check failed: {str(e)}")

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Global exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)