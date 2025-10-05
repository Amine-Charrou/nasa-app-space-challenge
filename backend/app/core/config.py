import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    database_url: str = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/urbanhealthhex")

    # NASA Credentials
    nasa_username: Optional[str] = os.getenv("NASA_USERNAME")
    nasa_password: Optional[str] = os.getenv("NASA_PASSWORD")

    # HuggingFace
    hf_token: Optional[str] = os.getenv("HF_TOKEN")

    # Redis
    redis_url: str = os.getenv("REDIS_URL", "redis://localhost:6379")

    # API Configuration
    api_secret_key: str = os.getenv("API_SECRET_KEY", "your-secret-key-change-this")
    debug: bool = os.getenv("DEBUG", "false").lower() == "true"

    # Model Configuration
    model_cache_dir: str = os.getenv("MODEL_CACHE_DIR", "./model_cache")
    max_analysis_area_km2: float = 100.0  # Maximum analysis area in km²
    default_h3_resolution: int = 9

    # Rate Limiting
    rate_limit_per_minute: int = 60

    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
