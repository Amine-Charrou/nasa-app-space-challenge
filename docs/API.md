# UrbanHealthHex API Reference

## Overview

The UrbanHealthHex API provides endpoints for NASA AI-powered urban health analysis, heat island detection, and intervention recommendations.

**Base URL**: `http://localhost:8000`
**API Version**: 1.0.0
**Documentation**: http://localhost:8000/docs

## Authentication

Currently using environment-based NASA authentication. Future versions will implement JWT tokens.

## Core Endpoints

### Health Check
```http
GET /health
```

**Response**:
```json
{
  "status": "healthy",
  "database": "connected",
  "nasa_models": "loaded"
}
```

### AI Analysis

#### Analyze Region with NASA AI
```http
POST /api/analyze-region-ai/
```

**Request Body**:
```json
{
  "bbox": "34.0,-118.3,34.1,-118.2",
  "analysis_type": "comprehensive",
  "resolution": 9,
  "date_range": ["2024-01-01", "2024-12-31"]
}
```

**Parameters**:
- `bbox` (string): Bounding box as "lat1,lng1,lat2,lng2"
- `analysis_type` (string): "comprehensive", "heat_only", "vegetation"
- `resolution` (int): H3 resolution level (7-11)
- `date_range` (array): Optional date range for satellite data

**Response**:
```json
{
  "status": "success",
  "session_id": "uuid-string",
  "models_used": ["Prithvi-EO-1.0-100M", "Granite-LST"],
  "hexagons_analyzed": 150,
  "hotspots_detected": 12,
  "recommendations_generated": 8,
  "avg_uhi_intensity": 0.65,
  "results": {
    "h3_data": [
      ["h3_index", {
        "lat": 34.052,
        "lon": -118.243,
        "uhi_intensity": 0.82,
        "severity_level": 3,
        "is_hotspot": true,
        "temperature_anomaly": 0.45,
        "vegetation_deficit": 0.67,
        "urban_density": 0.89,
        "ai_confidence": 0.91
      }]
    ],
    "top_recommendations": [
      {
        "type": "heat_relief_urgent",
        "priority_score": 0.92,
        "title": "Emergency Cooling Center",
        "description": "AI models detect severe heat island",
        "intervention": "Install misting stations",
        "department": "Emergency Management",
        "timeline": "1-2 weeks",
        "estimated_cost": "$35,000-50,000",
        "expected_impact": "Cool area by 3-5°C",
        "ai_confidence": 0.89
      }
    ]
  }
}
```

#### Get AI Insights for Hexagon
```http
GET /api/ai-insights/{h3_index}
```

**Response**:
```json
{
  "h3_index": "8a2a1072b59ffff",
  "ai_analysis": {
    "uhi_intensity": 0.82,
    "severity_level": 3,
    "is_hotspot": true,
    "temperature_anomaly": 0.45,
    "vegetation_deficit": 0.67,
    "urban_density": 0.89,
    "ai_confidence": 0.91
  },
  "recommendations": [...],
  "model_attribution": {
    "models_used": ["Prithvi-EO-1.0-100M", "Granite-LST"],
    "analysis_date": "2025-10-04T21:00:00Z",
    "data_sources": ["HLS", "MODIS", "WorldPop"]
  }
}
```

### Hexagon Data

#### Get Hexagon Data
```http
GET /api/hexagons/
```

**Query Parameters**:
- `bbox` (string, required): Bounding box
- `layer` (string): "heat", "green", "population"
- `limit` (int): Maximum results (default: 1000)

**Response**:
```json
[
  {
    "h3_index": "8a2a1072b59ffff",
    "lat": 34.052,
    "lon": -118.243,
    "lst_day": 31.5,
    "ndvi": 0.25,
    "population": 850,
    "heat_risk_score": 0.75
  }
]
```

#### Get Hotspots
```http
GET /api/hotspots/
```

**Query Parameters**:
- `bbox` (string, required): Bounding box
- `metric` (string): "heat_risk_score", "uhi_intensity"
- `limit` (int): Maximum results (default: 10)

### Interventions

#### Get Interventions
```http
GET /api/interventions/
```

**Query Parameters**:
- `status` (string): "all", "proposed", "approved", "in_progress", "completed"
- `limit` (int): Maximum results (default: 100)

#### Approve Intervention
```http
POST /api/interventions/{intervention_id}/approve
```

**Response**:
```json
{
  "message": "Intervention approved successfully"
}
```

## NASA AI Models

### Prithvi-EO-1.0-100M
- **Purpose**: Urban pattern recognition and temporal analysis
- **Input**: HLS multi-spectral imagery (6 bands, 3 time steps)
- **Output**: Urban feature maps and attention weights
- **Accuracy**: Temporal Vision Transformer with 100M parameters

### Granite Geospatial LST
- **Purpose**: High-precision Land Surface Temperature prediction
- **Input**: HLS imagery + ERA5 temperature data
- **Output**: LST predictions in Celsius
- **Accuracy**: <1.7°C mean absolute error

### Prithvi-WxC-2300M
- **Purpose**: Weather and climate forecasting
- **Input**: MERRA-2 reanalysis data (160 variables)
- **Output**: Climate scenarios and forecasts
- **Scale**: 2.3 billion parameters

## Data Sources

### Satellite Data
- **HLS (Harmonized Landsat Sentinel-2)**: 30m resolution optical imagery
- **MODIS LST (MOD11A2)**: 8-day 1km Land Surface Temperature
- **MODIS NDVI (MOD13Q1)**: 16-day 250m vegetation index

### Auxiliary Data
- **WorldPop**: Population density (100m resolution)
- **ERA5**: Climate reanalysis data
- **OpenStreetMap**: Base maps and POI data

## Error Handling

### HTTP Status Codes
- `200`: Success
- `400`: Bad Request (invalid parameters)
- `404`: Not Found (resource doesn't exist)
- `500`: Internal Server Error
- `503`: Service Unavailable (health check failed)

### Error Response Format
```json
{
  "detail": "Error description",
  "error_code": "SPECIFIC_ERROR_CODE",
  "suggestions": ["Try reducing bbox size", "Check NASA credentials"]
}
```

### Common Errors

#### NASA Authentication Failed
```json
{
  "detail": "NASA Earthdata authentication failed",
  "error_code": "NASA_AUTH_ERROR",
  "suggestions": ["Check NASA_USERNAME and NASA_PASSWORD"]
}
```

#### Analysis Area Too Large
```json
{
  "detail": "Analysis area exceeds maximum size",
  "error_code": "AREA_TOO_LARGE",
  "max_area_km2": 100.0,
  "suggestions": ["Reduce bounding box size"]
}
```

#### Model Loading Error
```json
{
  "detail": "Failed to load NASA AI model",
  "error_code": "MODEL_LOAD_ERROR",
  "model": "Prithvi-EO-1.0-100M",
  "suggestions": ["Check internet connection", "Verify model cache"]
}
```

## Rate Limiting

- **Default**: 60 requests per minute per IP
- **AI Analysis**: 5 requests per minute per IP
- **Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`

## WebSocket Events (Future)

Real-time updates for long-running AI analysis:

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:8000/ws/analysis');

// Listen for progress updates
ws.onmessage = function(event) {
  const data = JSON.parse(event.data);
  console.log(data.progress, data.step);
};
```

## SDK Examples

### Python
```python
import requests

# Analyze region
response = requests.post('http://localhost:8000/api/analyze-region-ai/', json={
    'bbox': '34.0,-118.3,34.1,-118.2',
    'analysis_type': 'comprehensive'
})

results = response.json()
print(f"Detected {results['hotspots_detected']} heat islands")
```

### JavaScript
```javascript
// Analyze region
const response = await fetch('/api/analyze-region-ai/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    bbox: '34.0,-118.3,34.1,-118.2',
    analysis_type: 'comprehensive'
  })
});

const results = await response.json();
console.log(`Detected ${results.hotspots_detected} heat islands`);
```

### cURL
```bash
# Analyze region
curl -X POST http://localhost:8000/api/analyze-region-ai/ \
  -H "Content-Type: application/json" \
  -d '{
    "bbox": "34.0,-118.3,34.1,-118.2",
    "analysis_type": "comprehensive"
  }'
```

## Performance

### Response Times
- **Health Check**: <100ms
- **Hexagon Data**: <500ms
- **AI Analysis**: 10-60 seconds (depending on area size)
- **Hotspot Detection**: <1 second

### Optimization Tips
- Use smaller bounding boxes for faster analysis
- Cache results for repeated queries
- Use appropriate H3 resolution for your use case
- Enable model caching for faster subsequent analyses

## Monitoring

### Metrics Endpoints
- `/metrics`: Prometheus metrics
- `/health`: Service health status
- `/api/sessions/`: Analysis session status

### Key Metrics
- Request count and latency
- AI model inference time
- NASA data fetch time
- Active analysis sessions
- Error rates by endpoint

## Changelog

### v1.0.0 (Current)
- Initial release with NASA AI integration
- Prithvi-EO and Granite LST models
- H3 hexagonal grid analysis
- Real-time heat island detection
- Intervention recommendations

### Roadmap
- v1.1.0: WebSocket support for real-time updates
- v1.2.0: Additional NASA models (air quality, flooding)
- v1.3.0: Multi-city batch analysis
- v2.0.0: Advanced climate scenario planning