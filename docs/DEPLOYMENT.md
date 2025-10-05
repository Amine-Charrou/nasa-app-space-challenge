# UrbanHealthHex Deployment Guide

## Production Deployment Options

### Option 1: Docker Compose (Recommended for Small-Medium Scale)

#### Prerequisites
- Docker 20.x+
- Docker Compose 2.x+
- 8GB+ RAM
- 50GB+ storage

#### 1. Production Configuration
```bash
# Clone repository
git clone https://github.com/yourusername/urbanhealthhex.git
cd urbanhealthhex

# Copy production environment
cp .env.production .env
```

Edit `.env` for production:
```bash
# NASA Credentials
NASA_USERNAME=your_production_nasa_username
NASA_PASSWORD=your_production_nasa_password

# Database
DATABASE_URL=postgresql://postgres:secure_password@db:5432/urbanhealthhex

# Security
API_SECRET_KEY=your-very-secure-secret-key-here
DEBUG=false
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# Performance
WORKERS=4
MAX_CONNECTIONS=100
```

#### 2. SSL/TLS Configuration
```bash
# Generate SSL certificates (Let's Encrypt)
sudo apt install certbot
sudo certbot certonly --standalone -d yourdomain.com

# Copy certificates to project
cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ./ssl/
cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ./ssl/
```

#### 3. Production Docker Compose
```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./ssl:/etc/nginx/ssl
    environment:
      - NODE_ENV=production
    depends_on:
      - backend

  backend:
    build: ./backend
    environment:
      - DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@db:5432/urbanhealthhex
      - NASA_USERNAME=${NASA_USERNAME}
      - NASA_PASSWORD=${NASA_PASSWORD}
    depends_on:
      - db
      - redis

  db:
    image: postgis/postgis:13-3.1
    environment:
      - POSTGRES_DB=urbanhealthhex
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

#### 4. Deploy
```bash
# Start production services
docker-compose -f docker-compose.prod.yml up -d

# Initialize database
docker-compose -f docker-compose.prod.yml exec backend alembic upgrade head

# Verify deployment
curl https://yourdomain.com/health
```

### Option 2: Kubernetes (Recommended for Large Scale)

#### Prerequisites
- Kubernetes cluster (1.20+)
- kubectl configured
- Helm 3.x
- 16GB+ RAM per node
- Persistent storage

#### 1. Create Namespace
```bash
kubectl create namespace urbanhealthhex
```

#### 2. Database Setup
```yaml
# k8s/postgres.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-pvc
  namespace: urbanhealthhex
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 100Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: urbanhealthhex
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgis/postgis:13-3.1
        env:
        - name: POSTGRES_DB
          value: urbanhealthhex
        - name: POSTGRES_USER
          value: postgres
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: postgres-secret
              key: password
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
      volumes:
      - name: postgres-storage
        persistentVolumeClaim:
          claimName: postgres-pvc
```

#### 3. Backend Deployment
```yaml
# k8s/backend.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: urbanhealthhex
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: urbanhealthhex/backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: database-url
        - name: NASA_USERNAME
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: nasa-username
        - name: NASA_PASSWORD
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: nasa-password
        resources:
          requests:
            memory: "4Gi"
            cpu: "1000m"
            nvidia.com/gpu: "1"
          limits:
            memory: "8Gi"
            cpu: "2000m"
            nvidia.com/gpu: "1"
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: urbanhealthhex
spec:
  selector:
    app: backend
  ports:
  - port: 8000
    targetPort: 8000
  type: ClusterIP
```

#### 4. Frontend Deployment
```yaml
# k8s/frontend.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: urbanhealthhex
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: urbanhealthhex/frontend:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "512Mi"
            cpu: "100m"
          limits:
            memory: "1Gi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: urbanhealthhex
spec:
  selector:
    app: frontend
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
```

#### 5. Ingress Configuration
```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: urbanhealthhex-ingress
  namespace: urbanhealthhex
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - yourdomain.com
    secretName: urbanhealthhex-tls
  rules:
  - host: yourdomain.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: backend-service
            port:
              number: 8000
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend-service
            port:
              number: 80
```

#### 6. Deploy to Kubernetes
```bash
# Apply configurations
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n urbanhealthhex

# Get external IP
kubectl get services -n urbanhealthhex
```

### Option 3: AWS ECS/Fargate

#### 1. Build and Push Images
```bash
# Build images
docker build -t your-account.dkr.ecr.region.amazonaws.com/urbanhealthhex-backend:latest ./backend
docker build -t your-account.dkr.ecr.region.amazonaws.com/urbanhealthhex-frontend:latest ./frontend

# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account.dkr.ecr.region.amazonaws.com
docker push your-account.dkr.ecr.region.amazonaws.com/urbanhealthhex-backend:latest
docker push your-account.dkr.ecr.region.amazonaws.com/urbanhealthhex-frontend:latest
```

#### 2. ECS Task Definition
```json
{
  "family": "urbanhealthhex-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "2048",
  "memory": "4096",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/urbanhealthhex-backend:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "DATABASE_URL",
          "value": "postgresql://user:pass@rds-endpoint:5432/urbanhealthhex"
        }
      ],
      "secrets": [
        {
          "name": "NASA_USERNAME",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:urbanhealthhex/nasa-username"
        },
        {
          "name": "NASA_PASSWORD",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:urbanhealthhex/nasa-password"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/urbanhealthhex",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### Option 4: Google Cloud Run

#### 1. Build and Deploy
```bash
# Set project
gcloud config set project your-project-id

# Build and deploy backend
gcloud run deploy urbanhealthhex-backend \
  --source ./backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 4Gi \
  --cpu 2 \
  --timeout 3600 \
  --set-env-vars DATABASE_URL=your-database-url

# Build and deploy frontend
gcloud run deploy urbanhealthhex-frontend \
  --source ./frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1
```

## Monitoring and Logging

### Application Monitoring
```yaml
# k8s/monitoring.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: urbanhealthhex
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
    - job_name: 'urbanhealthhex-backend'
      static_configs:
      - targets: ['backend-service:8000']
    - job_name: 'urbanhealthhex-frontend'
      static_configs:
      - targets: ['frontend-service:80']
```

### Log Aggregation
```yaml
# k8s/fluentd.yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: fluentd
  namespace: urbanhealthhex
spec:
  selector:
    matchLabels:
      name: fluentd
  template:
    metadata:
      labels:
        name: fluentd
    spec:
      containers:
      - name: fluentd
        image: fluent/fluentd-kubernetes-daemonset:v1-debian-elasticsearch
        env:
        - name: FLUENT_ELASTICSEARCH_HOST
          value: "elasticsearch.logging.svc.cluster.local"
        - name: FLUENT_ELASTICSEARCH_PORT
          value: "9200"
```

## Security Configuration

### SSL/TLS
```bash
# Generate self-signed certificate for testing
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout /etc/ssl/private/urbanhealthhex.key \
  -out /etc/ssl/certs/urbanhealthhex.crt
```

### Environment Variables
```bash
# Production secrets
export API_SECRET_KEY=$(openssl rand -base64 32)
export DATABASE_PASSWORD=$(openssl rand -base64 16)
export JWT_SECRET_KEY=$(openssl rand -base64 32)
```

### Network Security
```yaml
# k8s/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: urbanhealthhex-network-policy
  namespace: urbanhealthhex
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: ingress-nginx
    ports:
    - protocol: TCP
      port: 8000
  egress:
  - to: []
    ports:
    - protocol: TCP
      port: 5432  # Database
    - protocol: TCP
      port: 6379  # Redis
    - protocol: TCP
      port: 443   # HTTPS
```

## Performance Optimization

### Database Optimization
```sql
-- Create indexes for better performance
CREATE INDEX idx_hexagons_h3_index ON hexagons(h3_index);
CREATE INDEX idx_hexagons_coordinates ON hexagons USING GIST(centroid);
CREATE INDEX idx_ai_analysis_h3_index ON ai_analysis_results(h3_index);
CREATE INDEX idx_ai_analysis_date ON ai_analysis_results(analysis_date);
```

### Caching Strategy
```yaml
# k8s/redis.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: urbanhealthhex
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        ports:
        - containerPort: 6379
        resources:
          requests:
            memory: "512Mi"
            cpu: "100m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        volumeMounts:
        - name: redis-data
          mountPath: /data
      volumes:
      - name: redis-data
        persistentVolumeClaim:
          claimName: redis-pvc
```

### Load Balancing
```yaml
# k8s/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: urbanhealthhex
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

## Backup and Disaster Recovery

### Database Backup
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="urbanhealthhex_backup_${DATE}.sql"

# Create backup
pg_dump $DATABASE_URL > $BACKUP_FILE

# Compress backup
gzip $BACKUP_FILE

# Upload to S3
aws s3 cp "${BACKUP_FILE}.gz" s3://your-backup-bucket/database/

# Clean up local file
rm "${BACKUP_FILE}.gz"
```

### Model Cache Backup
```bash
#!/bin/bash
# backup-models.sh
DATE=$(date +%Y%m%d_%H%M%S)

# Create tar archive of model cache
tar -czf "model_cache_${DATE}.tar.gz" ./model_cache/

# Upload to S3
aws s3 cp "model_cache_${DATE}.tar.gz" s3://your-backup-bucket/models/

# Clean up
rm "model_cache_${DATE}.tar.gz"
```

## Maintenance

### Health Checks
```bash
#!/bin/bash
# health-check.sh
echo "Checking UrbanHealthHex health..."

# Check API health
curl -f http://localhost:8000/health || exit 1

# Check database connection
psql $DATABASE_URL -c "SELECT 1;" || exit 1

# Check disk space
df -h | awk '$5 > 80 {print $0}' && exit 1

echo "All health checks passed!"
```

### Update Deployment
```bash
#!/bin/bash
# update.sh
echo "Updating UrbanHealthHex..."

# Pull latest code
git pull origin main

# Build new images
docker-compose build

# Deploy updates
docker-compose up -d

# Run migrations
docker-compose exec backend alembic upgrade head

echo "Update complete!"
```

## Troubleshooting

### Common Production Issues

#### 1. High Memory Usage
```bash
# Check memory usage
docker stats

# Scale down if needed
docker-compose up -d --scale backend=1
```

#### 2. Database Connection Pool Exhaustion
```python
# In app/core/database.py
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=20,
    max_overflow=30,
    pool_pre_ping=True
)
```

#### 3. Model Loading Timeouts
```bash
# Increase timeout in docker-compose
services:
  backend:
    environment:
      - MODEL_LOAD_TIMEOUT=300
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 300s
```

## Cost Optimization

### AWS Cost Optimization
- Use Spot Instances for non-critical workloads
- Implement auto-scaling to scale down during low usage
- Use S3 Intelligent Tiering for model storage
- Enable CloudWatch cost alerts

### GCP Cost Optimization
- Use Preemptible VMs for batch processing
- Implement committed use discounts for predictable workloads
- Use Cloud Storage Nearline for infrequently accessed data
- Enable budget alerts and quotas

## Support and Maintenance

### Monitoring Dashboard
- Prometheus + Grafana for metrics
- ELK Stack for log aggregation
- Uptime monitoring with Pingdom/UptimeRobot

### Alert Configuration
```yaml
# alerts.yaml
groups:
- name: urbanhealthhex
  rules:
  - alert: HighErrorRate
    expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
    for: 5m
    labels:
      severity: critical
    annotations:
      summary: "High error rate detected"
      
  - alert: DatabaseDown
    expr: up{job="postgres"} == 0
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Database is down"
```

### Maintenance Windows
- Schedule maintenance during low-traffic hours
- Use blue-green deployments for zero-downtime updates
- Implement automated rollback procedures
- Document all maintenance procedures

This deployment guide provides comprehensive instructions for deploying UrbanHealthHex in various production environments with proper monitoring, security, and maintenance procedures.