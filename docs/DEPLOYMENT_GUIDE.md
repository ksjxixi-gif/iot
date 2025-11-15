# IOT SENTINEL - Development & Deployment Guide

## Development Setup

### Backend Development

1. **Environment Setup:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

2. **Database Setup:**
```bash
# Create PostgreSQL database
createdb iot_sentinel

# Update DATABASE_URL in .env
DATABASE_URL=postgresql://postgres:password@localhost:5432/iot_sentinel
```

3. **Run Development Server:**
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

4. **Access API Documentation:**
```
http://localhost:8000/docs
```

### Frontend Development

1. **Environment Setup:**
```bash
cd frontend
npm install
cp .env.example .env
```

2. **Update Environment Variables:**
```
REACT_APP_API_URL=http://localhost:8000
```

3. **Start Development Server:**
```bash
npm start
```

4. **Access Application:**
```
http://localhost:3000
```

---

## Docker Deployment

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+

### Development Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Services Status
```bash
# Check if services are running
docker-compose ps

# Expected output:
# NAME                      STATUS
# iot-sentinel-db          Up (healthy)
# iot-sentinel-api         Up
# iot-sentinel-web         Up
```

### Access Services
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Database: localhost:5432

### Database Management

```bash
# Connect to PostgreSQL
docker exec -it iot-sentinel-db psql -U iot_user -d iot_sentinel

# View tables
\dt

# Export database
docker exec iot-sentinel-db pg_dump -U iot_user iot_sentinel > backup.sql

# Import database
docker exec -i iot-sentinel-db psql -U iot_user iot_sentinel < backup.sql
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] Update SECRET_KEY in backend
- [ ] Configure proper DATABASE_URL
- [ ] Set up HTTPS/TLS certificates
- [ ] Configure ALLOWED_ORIGINS
- [ ] Enable authentication
- [ ] Set up monitoring
- [ ] Configure log aggregation
- [ ] Set up backups
- [ ] Configure firewall rules

### Production Configuration

1. **Create `.env.prod` for backend:**
```
DATABASE_URL=postgresql://prod_user:strong_password@db.prod.internal:5432/iot_sentinel
SECRET_KEY=generate-a-strong-secret-key-here
ALLOWED_ORIGINS=https://yourdomain.com,https://api.yourdomain.com
DEBUG=false
```

2. **Create `.env.prod` for frontend:**
```
REACT_APP_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

3. **Production Docker Compose:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Cloud Deployment Options

#### AWS Deployment
```bash
# Using ECS
aws ecs create-service \
  --cluster iot-sentinel \
  --service-name api \
  --task-definition iot-sentinel-api:1
```

#### Google Cloud Platform
```bash
# Using Cloud Run
gcloud run deploy iot-sentinel \
  --image gcr.io/project/iot-sentinel:latest \
  --platform managed \
  --region us-central1
```

#### Heroku Deployment
```bash
# Create Procfile
echo "web: gunicorn main:app" > Procfile
git push heroku main
```

---

## Performance Optimization

### Backend Optimization
- Connection pooling for database
- Caching strategies for frequent queries
- Async task processing with Celery
- Load balancing with Nginx

### Frontend Optimization
- Code splitting and lazy loading
- Image optimization
- Minification and compression
- CDN integration

---

## Monitoring & Logging

### Backend Monitoring
```bash
# View application logs
docker-compose logs iot-sentinel-api

# Monitor resource usage
docker stats iot-sentinel-api
```

### Log Configuration
```python
# config.py
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/app.log'),
        logging.StreamHandler()
    ]
)
```

### Health Checks
```bash
# Health check endpoint
curl http://localhost:8000/health
```

---

## Backup & Recovery

### Database Backup
```bash
# Automated daily backup
0 2 * * * docker exec iot-sentinel-db pg_dump -U iot_user iot_sentinel > /backups/db_$(date +%Y%m%d).sql
```

### Recovery Procedure
```bash
# Stop services
docker-compose stop

# Restore from backup
docker-compose up -d postgres
docker exec -i iot-sentinel-db psql -U iot_user iot_sentinel < backup.sql

# Restart services
docker-compose up -d
```

---

## Security Hardening

### Network Security
```yaml
# docker-compose.yml
networks:
  iot-sentinel-network:
    driver: bridge
    driver_opts:
      com.docker.network.driver.mtu: 1450
```

### Container Security
- Run as non-root user
- Use read-only filesystems where possible
- Minimal base images
- Regular security scans

### Database Security
```sql
-- Create restricted user
CREATE ROLE api_user WITH LOGIN PASSWORD 'strong_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO api_user;
```

---

## Scaling

### Horizontal Scaling
```yaml
# docker-compose.prod.yml
services:
  backend:
    deploy:
      replicas: 3
    ports:
      - "8000:8000"
      - "8001:8000"
      - "8002:8000"
```

### Load Balancing with Nginx
```nginx
upstream backend {
    server backend-1:8000;
    server backend-2:8000;
    server backend-3:8000;
}

server {
    listen 80;
    server_name api.yourdomain.com;
    
    location / {
        proxy_pass http://backend;
    }
}
```

---

## Testing

### Backend Testing
```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest backend/tests/ -v

# Coverage report
pytest backend/tests/ --cov=backend --cov-report=html
```

### Frontend Testing
```bash
# Run tests
npm test

# Coverage report
npm test -- --coverage
```

### Integration Testing
```bash
# Start test environment
docker-compose -f docker-compose.test.yml up

# Run integration tests
pytest integration_tests/ -v

# Cleanup
docker-compose -f docker-compose.test.yml down
```

---

## Troubleshooting

### Common Issues

**PostgreSQL Connection Failed:**
```bash
# Check if postgres is running
docker-compose ps postgres

# View postgres logs
docker-compose logs postgres

# Rebuild postgres container
docker-compose up --build postgres
```

**Nmap Permission Denied:**
```bash
# Give nmap capability
sudo setcap cap_net_raw,cap_net_admin,cap_net_bind_service+ep /usr/bin/nmap
```

**API CORS Issues:**
```python
# Update ALLOWED_ORIGINS in config.py
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "https://yourdomain.com",
]
```

---

## Maintenance

### Regular Tasks
- Weekly: Review logs for errors
- Monthly: Update dependencies
- Monthly: Security patches
- Quarterly: Performance optimization review
- Annually: Infrastructure assessment

### Update Procedure
```bash
# Update dependencies
pip install --upgrade -r requirements.txt
npm update

# Rebuild containers
docker-compose build --no-cache

# Restart services
docker-compose restart
```

---

## Support & Resources

- FastAPI Documentation: https://fastapi.tiangolo.com
- React Documentation: https://react.dev
- Docker Documentation: https://docs.docker.com
- PostgreSQL Documentation: https://www.postgresql.org/docs
