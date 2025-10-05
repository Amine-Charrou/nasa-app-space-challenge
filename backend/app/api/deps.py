from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from app.core.database import get_db
import logging

logger = logging.getLogger(__name__)
security = HTTPBearer()

async def get_current_user(token: str = Depends(security)):
    """Get current user from token (simplified for demo)"""
    # In production, implement proper JWT validation
    return {"user_id": "demo_user", "role": "planner"}

async def verify_api_access(db: Session = Depends(get_db)):
    """Verify API access permissions"""
    # In production, implement rate limiting and access control
    return True
