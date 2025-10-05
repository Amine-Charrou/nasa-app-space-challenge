# UrbanHealthHex Setup Guide

## Prerequisites

### System Requirements
- **Operating System**: Windows 10+, macOS 10.15+, or Linux (Ubuntu 18.04+)
- **RAM**: 8GB minimum, 16GB recommended for AI model processing
- **Storage**: 10GB free space for models and data cache
- **Python**: 3.9 or higher
- **Node.js**: 16.x or higher
- **Docker**: 20.x or higher (for containerized deployment)

### NASA Earthdata Account
1. Visit [NASA Earthdata Registration](https://urs.earthdata.nasa.gov/)
2. Create a free account
3. Note your username and password for configuration

### HuggingFace Account (Optional)
1. Visit [HuggingFace](https://huggingface.co/)
2. Create a free account
3. Generate an access token for model downloads

## Installation Methods

### Method 1: Docker Compose (Recommended)

#### 1. Clone Repository
```bash
git clone https://github.com/yourusername/urbanhealthhex.git
cd urbanhealthhex
```

#### 2. Environment Configuration
```bash
cp .env.example .env
```

Edit `.env` file:
```bash
# NASA Earthdata Credentials
NASA_USERNAME=your_earthdata_username
NASA_PASSWORD=your_earthdata_password

# Optional: HuggingFace Token
HF_TOKEN=your_huggingface_token

# Database Configuration
DATABASE_URL=postgresql://postgres:password@db:5432/urbanhealthhex

# Application Settings
API_SECRET_KEY=your-secret-key-here
DEBUG=false
```

#### 3. Start Services
```bash
docker-compose up -d
```

#### 4. Initialize Database
```bash
docker-compose exec backend alembic upgrade head
```

#### 5. Verify Installation
- Frontend: http://localhost:3000
- API Documentation: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

### Method 2: Local Development

#### Backend Setup

1. **Create Virtual Environment**
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

2. **Install Dependencies**
```bash
pip install -r requirements.txt
```

3. **Database Setup**
```bash
# Install PostgreSQL locally or use Docker
docker run --name postgres-urbanhealth -e POSTGRES_PASSWORD=password -e POSTGRES_DB=urbanhealthhex -p 5432:5432 -d postgres:13

# Run migrations
alembic upgrade head
```

4. **Environment Variables**
```bash
export NASA_USERNAME=your_username
export NASA_PASSWORD=your_password
export DATABASE_URL=postgresql://postgres:password@localhost:5432/urbanhealthhex
```

5. **Start Backend**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Start Development Server**
```bash
npm start
```

## Configuration

### NASA Model Configuration

The system automatically downloads and caches NASA AI models:

- **Prithvi-EO-1.0-100M**: ~400MB
- **Granite LST**: ~200MB
- **Model Cache**: `./model_cache/`

### Database Configuration

#### PostgreSQL with PostGIS
```sql
-- Connect to PostgreSQL and create database
CREATE DATABASE urbanhealthhex;
CREATE EXTENSION postgis;
```

#### Environment Variables
```bash
DATABASE_URL=postgresql://username:password@host:port/database
```

### Redis Configuration (Optional)
For background task processing:
```bash
REDIS_URL=redis://localhost:6379/0
```

## Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Integration Tests
```bash
# Test API endpoints
curl http://localhost:8000/health

# Test AI analysis (requires NASA credentials)
curl -X POST http://localhost:8000/api/analyze-region-ai/ \
  -H "Content-Type: application/json" \
  -d '{"bbox": "34.0,-118.3,34.1,-118.2", "analysis_type": "comprehensive"}'
```

## Troubleshooting

### Common Issues

#### 1. NASA Authentication Failed
**Error**: `NASA Earthdata authentication failed`

**Solutions**:
- Verify NASA credentials in `.env` file
- Check internet connection
- Ensure account is activated (check email)

#### 2. Model Download Failed
**Error**: `Error loading NASA models`

**Solutions**:
- Check internet connection
- Verify HuggingFace token (optional)
- Clear model cache: `rm -rf model_cache/`

#### 3. Database Connection Error
**Error**: `database connection failed`

**Solutions**:
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists and PostGIS extension is installed

#### 4. Memory Issues
**Error**: `CUDA out of memory` or slow performance

**Solutions**:
- Reduce batch size in model inference
- Use CPU-only mode (models will run slower)
- Increase system RAM or use GPU with more VRAM

#### 5. Port Conflicts
**Error**: `Port 8000 already in use`

**Solutions**:
- Change port in `uvicorn` command: `--port 8001`
- Kill existing process: `lsof -ti:8000 | xargs kill -9`
- Use Docker to avoid port conflicts

### Performance Optimization

#### For Development
```bash
# Use smaller models for faster startup
export USE_DUMMY_MODELS=true

# Reduce logging verbosity
export LOG_LEVEL=WARNING
```

#### For Production
```bash
# Enable GPU acceleration
export CUDA_VISIBLE_DEVICES=0

# Use model quantization
export MODEL_QUANTIZATION=true

# Enable caching
export ENABLE_CACHE=true
```

## Development Workflow

### Making Changes

1. **Backend Changes**
```bash
cd backend
# Make changes to code
black app/  # Format code
pytest      # Run tests
uvicorn app.main:app --reload  # Restart server
```

2. **Frontend Changes**
```bash
cd frontend
# Make changes to code
npm run format  # Format code
npm test        # Run tests
npm start       # Restart dev server
```

### Database Migrations

```bash
# Create new migration
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

### Adding New Features

1. **New API Endpoint**
   - Add route in `app/api/routes/`
   - Create model in `app/models/`
   - Add tests in `tests/`

2. **New Frontend Component**
   - Create component in `src/components/`
   - Add types in `src/types/`
   - Add tests in `src/__tests__/`

## Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed production deployment instructions.

## Getting Help

### Documentation
- [API Reference](API.md)
- [Deployment Guide](DEPLOYMENT.md)
- [README](../README.md)

### Community
- GitHub Issues: [Report bugs or request features](https://github.com/yourusername/urbanhealthhex/issues)
- Discussions: [Ask questions](https://github.com/yourusername/urbanhealthhex/discussions)

### Support
- Email: support@urbanhealthhex.com
- Documentation: https://docs.urbanhealthhex.com

## License

This project is licensed under the MIT License. See [LICENSE](../LICENSE) for details.