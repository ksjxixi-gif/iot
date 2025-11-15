# Quick Start Guide - IOT SENTINEL

## 5-Minute Setup

### Prerequisites
- Docker & Docker Compose installed
- Git
- 4GB free disk space

### Step 1: Clone & Navigate
```bash
cd iot-sentinel
```

### Step 2: Start Services
```bash
docker-compose up -d
```

### Step 3: Wait for Health Check
```bash
docker-compose ps
# Should show all services with "Up" status
```

### Step 4: Access Application
```
Frontend:    http://localhost:3000
Backend API: http://localhost:8000
API Docs:    http://localhost:8000/docs
```

### Step 5: First Scan
1. Go to http://localhost:3000/scan
2. Enter network: `192.168.1.0/24` or single IP: `192.168.1.1`
3. Click "Start Scan"
4. View results in Dashboard

---

## Manual Setup (Without Docker)

### Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env

# Create database
createdb iot_sentinel

# Run server
uvicorn main:app --reload
```

Backend running at: http://localhost:8000

### Frontend Setup (3 minutes)

```bash
# Open new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm start
```

Frontend running at: http://localhost:3000

---

## Common Tasks

### Run First Network Scan

```bash
curl -X POST http://localhost:8000/scan-network \
  -H "Content-Type: application/json" \
  -d '{
    "network_range": "192.168.1.0/24",
    "scan_type": "quick"
  }'
```

### View Dashboard Statistics

```bash
curl http://localhost:8000/statistics
```

### Download Sample Report

```bash
curl -X POST http://localhost:8000/generate-report \
  -H "Content-Type: application/json" \
  -d '{
    "device_ids": ["your-device-id"],
    "report_type": "json"
  }' | jq
```

### Stop All Services

```bash
docker-compose down
```

### View Logs

```bash
# All logs
docker-compose logs -f

# Specific service
docker-compose logs -f backend
```

---

## Accessing Interactive API Documentation

Once backend is running, visit:
```
http://localhost:8000/docs
```

This opens an interactive Swagger UI where you can:
- Explore all endpoints
- Test API calls
- View request/response schemas
- Check status codes

---

## Default Credentials (Development Only)

| Service | URL | Username | Password |
|---------|-----|----------|----------|
| Database | localhost:5432 | iot_user | secure_password_123 |
| Frontend | localhost:3000 | - | - |
| Backend | localhost:8000 | - | - |

**⚠️ CHANGE THESE IN PRODUCTION!**

---

## Verify Installation

### Check if Services are Running

```bash
# Check Docker containers
docker-compose ps

# Check backend health
curl http://localhost:8000/health

# Check frontend accessibility
curl http://localhost:3000
```

### Expected Responses

**Backend Health:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "IOT SENTINEL Backend"
}
```

---

## Troubleshooting Quick Fixes

### Port Already in Use
```bash
# Find process using port 8000
lsof -i :8000

# Kill process
kill -9 <PID>

# Or use different port in .env
```

### Database Connection Error
```bash
# Verify PostgreSQL is running
docker-compose ps postgres

# Check database creation
docker exec iot-sentinel-db psql -U iot_user -d iot_sentinel -c "\dt"

# Restart database
docker-compose restart postgres
```

### Frontend Not Loading
```bash
# Check if Node process is running
npm start

# Clear Node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

---

## Next Steps

1. **Explore API** → Visit http://localhost:8000/docs
2. **Run Scan** → Go to http://localhost:3000/scan
3. **View Dashboard** → Check http://localhost:3000/dashboard
4. **Read Full Docs** → See `/docs` folder for detailed guides

---

## Documentation Files

| Document | Purpose |
|----------|---------|
| README.md | Project overview |
| API_DOCUMENTATION.md | Complete API reference |
| THREAT_SCORING.md | Scoring algorithm explanation |
| DEPLOYMENT_GUIDE.md | Production deployment |
| ARCHITECTURE.md | Technical architecture |

---

## Support

For issues:
1. Check logs: `docker-compose logs`
2. Review documentation in `/docs`
3. Check GitHub issues
4. Contact: info@iotsentinel.com

---

## Key Features to Try

✅ **Network Scanning**
- Automatic device discovery
- Port enumeration
- Service version detection

✅ **Vulnerability Detection**
- CVE mapping
- Protocol analysis
- Risk scoring

✅ **Dashboard Analytics**
- Real-time statistics
- Severity distribution
- Device inventory

✅ **Report Generation**
- PDF exports
- JSON format
- Recommendations included

---

## Security Notes

- ⚠️ Only perform scans on networks you own or have permission to scan
- ⚠️ Change default credentials before production deployment
- ⚠️ Enable HTTPS/TLS in production
- ⚠️ Restrict API access to authorized users
- ⚠️ Regular security updates recommended
