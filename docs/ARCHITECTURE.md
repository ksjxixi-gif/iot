# IOT SENTINEL - Technical Architecture

## System Overview

```
┌────────────────────────────────────────────────────────────────┐
│                     USER INTERFACE LAYER                       │
│                    React Frontend (Port 3000)                  │
│  - Dashboard & Analytics                                      │
│  - Network Scanning Interface                                 │
│  - Vulnerability Management                                  │
│  - Report Generation & Download                              │
└────────────────┬─────────────────────────────────────────────┘
                 │ REST API (Axios Client)
┌────────────────▼─────────────────────────────────────────────┐
│                  APPLICATION LAYER                            │
│             FastAPI Backend (Port 8000)                       │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           API Endpoints (Router)                        │ │
│  ├─────────────────────────────────────────────────────────┤ │
│  │ • /devices - Device management                          │ │
│  │ • /scan-network - Network discovery                     │ │
│  │ • /scan-device - Single device scan                     │ │
│  │ • /vulnerabilities - CVE management                     │ │
│  │ • /protocols - Protocol analysis                        │ │
│  │ • /generate-report - Report creation                    │ │
│  │ • /statistics - Analytics                               │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │        Business Logic Layer                             │ │
│  ├─────────────────────────────────────────────────────────┤ │
│  │ • Scanner Orchestration                                 │ │
│  │ • Threat Scoring Engine                                 │ │
│  │ • Vulnerability Detection                               │ │
│  │ • Recommendation Engine                                 │ │
│  │ • Report Generation                                     │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │        Security & Processing                            │ │
│  ├─────────────────────────────────────────────────────────┤ │
│  │ • Input Validation & Sanitization                       │ │
│  │ • Rate Limiting                                          │ │
│  │ • Async Task Processing                                 │ │
│  │ • Error Handling & Logging                              │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────┬─────────────────────────────────────────────┘
                 │
    ┌────────────┼────────────────┬──────────────┐
    │            │                │              │
┌───▼────┐  ┌───▼─────┐  ┌──────▼──┐  ┌───────▼──────┐
│  Nmap  │  │Scanning │  │ Protocol │  │  Threat &    │
│Scanner │  │ Engines │  │Analyzer  │  │ Vulnerability│
│        │  │         │  │          │  │   Detection  │
└────────┘  └─────────┘  └──────────┘  └──────────────┘
│                │                │              │
└────────────────┼────────────────┴──────────────┘
                 │ Socket/IPC Communication
┌────────────────▼─────────────────────────────────────────────┐
│               DATA PERSISTENCE LAYER                         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │        PostgreSQL Database (Port 5432)               │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │ Tables:                                              │  │
│  │ • devices - Scanned IoT devices                      │  │
│  │ • scans - Scan history and results                  │  │
│  │ • vulnerabilities - Detected CVEs                    │  │
│  │ • protocols - Protocol analysis data                │  │
│  │ • reports - Generated reports                        │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App
├── Navbar
│   ├── Logo
│   └── Navigation Links
├── Pages
│   ├── Home (Landing page with hero section)
│   ├── Dashboard (Analytics & statistics)
│   ├── Scan (Network scanner interface)
│   └── Vulnerabilities (CVE management)
├── Components
│   ├── Charts (Recharts integration)
│   ├── DataTable (Device listings)
│   └── Forms (Scan configuration)
└── Footer
    └── Links & Social
```

### Backend Modules

```
Backend
├── main.py (FastAPI application)
├── config.py (Configuration management)
├── database.py (Database connection)
├── models.py (SQLAlchemy ORM models)
├── schemas.py (Pydantic validation)
├── scanner.py (Nmap integration)
│   ├── NmapScanner
│   ├── ProtocolAnalyzer
│   └── VulnerabilityDetector
└── threat_scoring.py (Risk assessment)
    ├── ThreatScorer
    └── RecommendationEngine
```

## Data Flow

### Network Scan Workflow

```
1. User initiates scan
   └─> Frontend sends POST /scan-network

2. Backend receives request
   └─> Create scan record (status: pending)
   └─> Validate network range input
   └─> Queue background task

3. Background task executes
   ├─> Run Nmap scan
   ├─> Parse results
   └─> Create device records

4. Process results
   ├─> Analyze protocols
   ├─> Detect vulnerabilities
   ├─> Calculate risk scores
   └─> Store in database

5. Update scan status (completed)
   └─> Frontend polls status endpoint
   └─> Display results

6. User views dashboard
   └─> Charts populated with data
   └─> Device inventory shown
```

### Vulnerability Detection Workflow

```
Detected Services
       ↓
Protocol Analyzer
├─> Identify protocols (MQTT, CoAP, HTTP, etc.)
├─> Assess encryption status
├─> Check authentication requirement
└─> Assign risk level
       ↓
Vulnerability Detector
├─> Map to known CVEs
├─> Check weak ports
├─> Identify misconfigurations
└─> Calculate CVSS scores
       ↓
Threat Scorer
├─> Weight all factors
├─> Generate risk score (0-100)
└─> Categorize risk level
       ↓
Recommendation Engine
├─> Generate remediation steps
├─> Provide security controls
└─> Output best practices
       ↓
Database Storage
       ↓
Frontend Display
```

## Database Schema

### Devices Table
```sql
CREATE TABLE devices (
    id VARCHAR(36) PRIMARY KEY,
    ip_address VARCHAR(45) UNIQUE NOT NULL,
    mac_address VARCHAR(17),
    hostname VARCHAR(255),
    device_type VARCHAR(100),
    os_info VARCHAR(255),
    manufacturer VARCHAR(255),
    open_ports JSON,
    protocols JSON,
    risk_score FLOAT,
    last_scan TIMESTAMP,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### Vulnerabilities Table
```sql
CREATE TABLE vulnerabilities (
    id VARCHAR(36) PRIMARY KEY,
    device_id VARCHAR(36) REFERENCES devices(id),
    cve_id VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    severity VARCHAR(20),
    cvss_score FLOAT,
    affected_port INTEGER,
    affected_service VARCHAR(100),
    remediation TEXT,
    detected_at TIMESTAMP
);
```

### Protocols Table
```sql
CREATE TABLE protocols (
    id VARCHAR(36) PRIMARY KEY,
    device_id VARCHAR(36) REFERENCES devices(id),
    protocol_name VARCHAR(50) NOT NULL,
    port INTEGER NOT NULL,
    version VARCHAR(50),
    anomalies JSON,
    encryption VARCHAR(50),
    auth_required BOOLEAN,
    risk_level VARCHAR(20),
    analyzed_at TIMESTAMP
);
```

## API Communication

### Request Flow

```
Frontend (React)
    ↓
API Client (Axios)
    ↓ HTTP/CORS
Backend (FastAPI)
    ↓
Middleware (CORS, Auth, Validation)
    ↓
Route Handlers
    ↓
Business Logic Layer
    ↓
Database ORM (SQLAlchemy)
    ↓
PostgreSQL
```

### Response Flow

```
PostgreSQL Query Result
    ↓
SQLAlchemy Model
    ↓
Pydantic Schema (Validation/Serialization)
    ↓
JSON Response
    ↓ HTTP
Frontend (React)
    ↓
State Management
    ↓
UI Components (Rendered)
```

## Security Architecture

### Input Validation
```
User Input
    ↓
Frontend Validation (React)
    ↓
API Request
    ↓
Backend Validation (Pydantic)
    ↓
Sanitization
    ↓
Database Query (Prepared Statements)
```

### Authentication Flow (Future)
```
User Credentials
    ↓
Hash (bcrypt)
    ↓
Compare with Database
    ↓
Generate JWT Token
    ↓
Return Token
    ↓
Include in Headers (Bearer Token)
    ↓
Validate on Each Request
```

## Performance Optimization

### Caching Strategy
```
Frequently Accessed Data
    ↓
In-Memory Cache (Redis - Future)
    ↓
TTL: 5-15 minutes
    ↓
Invalidate on Update
```

### Database Optimization
- Connection pooling
- Indexed queries on ip_address, severity
- Pagination for large datasets
- Lazy loading relationships

### Frontend Optimization
- Code splitting by route
- Lazy loading components
- Image optimization
- CSS-in-JS performance

## Scalability Design

### Horizontal Scaling
- Stateless backend services
- Load balancing with Nginx
- Distributed scanning with job queue
- Database replication

### Vertical Scaling
- Increase compute resources
- Database optimization
- Caching implementation
- Connection pooling

## Error Handling & Recovery

### Exception Flow
```
Exception Occurs
    ↓
Try/Catch Block
    ↓
Log Error Details
    ↓
Determine Error Type
    ↓
Return Appropriate HTTP Status
    ↓
Send Error Response to Frontend
    ↓
Frontend Displays Error Message
```

### Retry Logic
- Exponential backoff for failed scans
- Max 3 retry attempts
- Timeout handling
- Graceful degradation

## Monitoring & Observability

### Metrics Collected
- Request latency (p50, p95, p99)
- Error rates
- Database query performance
- Scan completion rates
- Resource utilization

### Logging Strategy
- Application logs → File
- Error logs → Separate file
- Access logs → Nginx
- Debug logs → Console (dev only)

## Disaster Recovery

### Backup Strategy
- Daily database backups
- Incremental backup support
- 30-day retention
- Off-site storage

### Recovery Procedures
- RTO: 1 hour
- RPO: 1 day
- Test recovery monthly
- Documented runbooks
