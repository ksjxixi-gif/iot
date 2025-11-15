# IOT SENTINEL - Security Scanning Platform

Complete full-stack application for IoT device discovery, vulnerability assessment, and security analysis.

## 📋 Project Overview

IOT SENTINEL is a professional-grade security scanning and vulnerability assessment platform designed to:
- Discover and fingerprint IoT devices on networks
- Analyze communication protocols (HTTP, MQTT, CoAP, etc.)
- Detect vulnerabilities and security misconfigurations
- Generate threat scores and security recommendations
- Provide comprehensive PDF/JSON reports

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│          React Frontend (Port 3000)                 │
│  - Dashboard with real-time statistics              │
│  - Network scanning interface                       │
│  - Vulnerability management                        │
│  - Interactive charts & reports                     │
└──────────────────┬──────────────────────────────────┘
                   │ REST API
┌──────────────────▼──────────────────────────────────┐
│        FastAPI Backend (Port 8000)                  │
│  - Device management endpoints                      │
│  - Network scanning orchestration                   │
│  - Vulnerability detection                         │
│  - Threat scoring & recommendations                │
│  - Report generation                               │
└──────────────────┬──────────────────────────────────┘
                   │
    ┌──────────────┼──────────────┐
    │              │              │
┌───▼───────┐  ┌──▼──────────┐  ┌▼──────────────┐
│   Nmap    │  │ PostgreSQL  │  │Protocol       │
│  Scanner  │  │ Database    │  │Analyzer       │
└───────────┘  └─────────────┘  └───────────────┘
```

## 📁 Directory Structure

```
iot-sentinel/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── models.py            # Database models
│   ├── schemas.py           # Pydantic schemas
│   ├── database.py          # Database configuration
│   ├── config.py            # App configuration
│   ├── scanner.py           # Nmap integration & scanning
│   ├── threat_scoring.py    # Risk assessment algorithms
│   ├── requirements.txt      # Python dependencies
│   ├── Dockerfile           # Container configuration
│   └── .env.example         # Environment template
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.js          # Landing page
│   │   │   ├── Dashboard.js     # Analytics dashboard
│   │   │   ├── Scan.js          # Scanning interface
│   │   │   └── Vulnerabilities.js
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── Footer.js
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   ├── styles/
│   │   │   └── Global.js        # Styled components
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   ├── Dockerfile
│   ├── .env.example
│   └── public/index.html
│
├── docs/
│   └── README.md             # Full documentation
│
├── docker-compose.yml        # Multi-container setup
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose OR
- Python 3.11+, Node.js 18+, PostgreSQL 15+
- Nmap installed on system

### Using Docker (Recommended)

```bash
# Clone repository
git clone <repository-url>
cd iot-sentinel

# Start services
docker-compose up -d

# Access application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/docs
```

### Manual Setup

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env file from .env.example
cp .env.example .env

# Run migrations and start server
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

**Database:**
```bash
# Create PostgreSQL database
createdb iot_sentinel
```

## 📊 API Endpoints

### Devices
- `GET /devices` - List all scanned devices
- `GET /devices/{id}` - Get device details
- `POST /devices` - Create device record
- `DELETE /devices/{id}` - Delete device

### Scanning
- `POST /scan-network` - Scan network range (CIDR)
- `POST /scan-device/{ip}` - Scan single device
- `GET /scan/{id}` - Get scan status

### Vulnerabilities
- `GET /vulnerabilities` - List vulnerabilities
- `GET /vulnerabilities/{id}` - Get vulnerability details

### Reports
- `POST /generate-report` - Generate assessment report
- `GET /report/{id}` - Get report details
- `GET /report/{id}/download` - Download PDF/JSON

### Statistics
- `GET /statistics` - Overall security statistics
- `GET /health` - Health check

## 🔒 Security Features

1. **Threat Scoring Algorithm**
   - Weighted risk calculation
   - Open port assessment
   - Protocol risk analysis
   - Vulnerability severity mapping
   - Service criticality evaluation

2. **Vulnerability Detection**
   - CVE database integration
   - Port-based vulnerability mapping
   - Protocol security analysis
   - Weak configuration detection

3. **Recommendations Engine**
   - AI-powered remediation steps
   - Device-specific security measures
   - Network segmentation suggestions
   - Best practice guidelines

## 📈 Dashboard Features

- Real-time device statistics
- Vulnerability severity distribution
- Risk score visualization
- Device inventory management
- Scan history and results
- Interactive charts with Recharts

## 🛠️ Technology Stack

**Backend:**
- FastAPI - Modern web framework
- SQLAlchemy - ORM
- PostgreSQL - Database
- Nmap - Network scanning
- Python-nmap - Nmap wrapper

**Frontend:**
- React 18 - UI framework
- Styled Components - CSS-in-JS
- Framer Motion - Animations
- Recharts - Data visualization
- Axios - HTTP client

**DevOps:**
- Docker & Docker Compose
- PostgreSQL 15
- Uvicorn ASGI server

## 🔧 Configuration

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/iot_sentinel
SECRET_KEY=your-secret-key
NMAP_TIMEOUT=300
MAX_THREADS=10
ALLOWED_ORIGINS=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8000
```

## 📝 API Usage Examples

### Start Network Scan
```bash
curl -X POST http://localhost:8000/scan-network \
  -H "Content-Type: application/json" \
  -d '{
    "network_range": "192.168.1.0/24",
    "scan_type": "quick",
    "ports": "22,80,443,8080"
  }'
```

### Get Device Vulnerabilities
```bash
curl http://localhost:8000/vulnerabilities?device_id=<device-id>&severity=critical
```

### Generate Report
```bash
curl -X POST http://localhost:8000/generate-report \
  -H "Content-Type: application/json" \
  -d '{
    "device_ids": ["device-id-1", "device-id-2"],
    "report_type": "pdf"
  }'
```

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

## 📦 Deployment

### Production Build
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables for Production
- Set strong `SECRET_KEY`
- Configure production `DATABASE_URL`
- Update `ALLOWED_ORIGINS` for your domain
- Enable HTTPS/TLS

## 🐛 Troubleshooting

**Nmap not found:**
```bash
# Linux
apt-get install nmap

# macOS
brew install nmap

# Windows
Download from https://nmap.org/
```

**Database connection error:**
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

**CORS errors:**
- Add frontend URL to ALLOWED_ORIGINS
- Restart backend service

## 📄 License

MIT License - See LICENSE file for details

## 👥 Contributing

Contributions welcome! Please follow these steps:
1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open pull request

## 📧 Support

For issues and questions:
- GitHub Issues: <repository-url>/issues
- Email: info@iotsentinel.com
- Documentation: /docs

## 🎯 Future Enhancements

- [ ] Multi-user authentication & RBAC
- [ ] Automated recurring scans
- [ ] Machine learning anomaly detection
- [ ] Mobile application
- [ ] Advanced threat intelligence
- [ ] Integration with SIEM systems
- [ ] Compliance reporting (GDPR, HIPAA, PCI-DSS)
- [ ] WebSocket real-time updates
