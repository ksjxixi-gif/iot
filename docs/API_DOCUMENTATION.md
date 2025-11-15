# API Documentation - IOT SENTINEL

## Base URL
```
http://localhost:8000
```

## Authentication
Currently, the API is open without authentication. For production, JWT authentication should be implemented.

---

## Endpoints Overview

### 1. ROOT ENDPOINTS

#### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "IOT SENTINEL Backend"
}
```

---

### 2. DEVICE MANAGEMENT

#### List All Devices
```http
GET /devices?skip=0&limit=100
```

**Response:**
```json
[
  {
    "id": "device-uuid",
    "ip_address": "192.168.1.100",
    "hostname": "router-main",
    "device_type": "Router",
    "os_info": "Linux 5.10",
    "manufacturer": "TP-Link",
    "open_ports": [22, 80, 443],
    "protocols": ["SSH", "HTTP", "HTTPS"],
    "risk_score": 45.5,
    "last_scan": "2024-01-15T09:30:00.000Z",
    "created_at": "2024-01-15T08:00:00.000Z"
  }
]
```

#### Get Device Details
```http
GET /devices/{device_id}
```

**Response:**
```json
{
  "id": "device-uuid",
  "ip_address": "192.168.1.100",
  "hostname": "router-main",
  "device_type": "Router",
  "risk_score": 45.5,
  ...
}
```

#### Create Device
```http
POST /devices
```

**Request Body:**
```json
{
  "ip_address": "192.168.1.100",
  "mac_address": "00:11:22:33:44:55",
  "hostname": "router-main",
  "device_type": "Router"
}
```

#### Delete Device
```http
DELETE /devices/{device_id}
```

**Response:**
```json
{
  "message": "Device deleted successfully"
}
```

---

### 3. SCANNING OPERATIONS

#### Scan Network
```http
POST /scan-network
```

**Request Body:**
```json
{
  "network_range": "192.168.1.0/24",
  "scan_type": "quick",
  "ports": "22,80,443,8080"
}
```

**Response:**
```json
{
  "id": "scan-uuid",
  "device_id": "scan-uuid",
  "scan_type": "network",
  "status": "running",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

#### Scan Single Device
```http
POST /scan-device/{ip_address}?scan_type=full
```

**Response:**
```json
{
  "id": "scan-uuid",
  "device_id": "device-uuid",
  "scan_type": "full",
  "status": "running",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

#### Get Scan Status
```http
GET /scan/{scan_id}
```

**Response:**
```json
{
  "id": "scan-uuid",
  "device_id": "device-uuid",
  "scan_type": "full",
  "status": "completed",
  "results": {
    "192.168.1.100": {
      "status": "up",
      "open_ports": [22, 80, 443],
      "services": {
        "22": {
          "state": "open",
          "name": "ssh",
          "product": "OpenSSH",
          "version": "7.4"
        }
      },
      "os_detection": [
        {
          "name": "Linux 4.15 - 5.6",
          "accuracy": 95
        }
      ]
    }
  },
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

---

### 4. VULNERABILITY MANAGEMENT

#### List Vulnerabilities
```http
GET /vulnerabilities?device_id=device-uuid&severity=critical
```

**Query Parameters:**
- `device_id` (optional) - Filter by device
- `severity` (optional) - critical, high, medium, low

**Response:**
```json
[
  {
    "id": "vuln-uuid",
    "cve_id": "CVE-2024-1234",
    "title": "Unauthenticated MQTT Broker",
    "description": "MQTT broker accepting connections without authentication",
    "severity": "high",
    "cvss_score": 7.5,
    "affected_port": 1883,
    "affected_service": "MQTT",
    "remediation": "Enable MQTT authentication and TLS encryption",
    "detected_at": "2024-01-15T10:30:00.000Z"
  }
]
```

#### Get Vulnerability Details
```http
GET /vulnerabilities/{vulnerability_id}
```

---

### 5. PROTOCOL ANALYSIS

#### List Protocols
```http
GET /protocols?device_id=device-uuid
```

**Response:**
```json
[
  {
    "id": "protocol-uuid",
    "protocol_name": "MQTT",
    "port": 1883,
    "version": "3.1.1",
    "encryption": null,
    "auth_required": false,
    "risk_level": "high"
  }
]
```

#### Analyze Device Protocols
```http
GET /analyze-protocols/{device_id}
```

**Response:**
```json
{
  "device_id": "device-uuid",
  "protocols": [
    {
      "protocol_name": "MQTT",
      "port": 1883,
      "version": "3.1.1",
      "encryption": null,
      "auth_required": false,
      "risk_level": "high",
      "anomalies": []
    }
  ]
}
```

---

### 6. REPORT GENERATION

#### Generate Report
```http
POST /generate-report
```

**Request Body:**
```json
{
  "device_ids": ["device-id-1", "device-id-2"],
  "report_type": "pdf"
}
```

**Response:**
```json
{
  "id": "report-uuid",
  "overall_risk_score": 62.3,
  "total_devices": 2,
  "total_vulnerabilities": 5,
  "generated_at": "2024-01-15T10:35:00.000Z"
}
```

#### Get Report
```http
GET /report/{report_id}
```

**Response:**
```json
{
  "id": "report-uuid",
  "overall_risk_score": 62.3,
  "total_devices": 2,
  "total_vulnerabilities": 5,
  "summary": {
    "critical": 1,
    "high": 2,
    "medium": 2,
    "low": 0
  },
  "recommendations": [
    "Enable MQTT authentication with strong credentials",
    "Implement access control lists (ACLs)",
    "Use TLS/SSL encryption (port 8883)",
    ...
  ],
  "generated_at": "2024-01-15T10:35:00.000Z"
}
```

#### Download Report
```http
GET /report/{report_id}/download
```

**Returns:** PDF or JSON file

---

### 7. STATISTICS

#### Get Overall Statistics
```http
GET /statistics
```

**Response:**
```json
{
  "total_devices": 15,
  "total_vulnerabilities": 42,
  "critical_vulnerabilities": 3,
  "high_vulnerabilities": 8,
  "average_risk_score": 58.5,
  "timestamp": "2024-01-15T10:40:00.000Z"
}
```

---

## Error Handling

### Error Response Format
```json
{
  "detail": "Error message describing what went wrong"
}
```

### HTTP Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `422` - Validation Error
- `500` - Server Error

### Common Errors

**404 Device Not Found:**
```json
{
  "detail": "Device not found"
}
```

**400 Invalid Network Range:**
```json
{
  "detail": "Invalid network range format"
}
```

**500 Scan Failed:**
```json
{
  "detail": "Nmap scan failed: Permission denied"
}
```

---

## Rate Limiting

Current rate limit: 5 requests per minute per IP

---

## WebSocket (Future)

Real-time scan updates via WebSocket:
```
ws://localhost:8000/ws/scan/{scan_id}
```

---

## Authentication (Future)

JWT token-based authentication will be added:

```http
POST /auth/login
```

```json
{
  "username": "user@example.com",
  "password": "password"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer"
}
```

---

## Example Workflows

### Complete IoT Network Assessment

1. **Start Network Scan**
```bash
curl -X POST http://localhost:8000/scan-network \
  -H "Content-Type: application/json" \
  -d '{"network_range": "192.168.1.0/24", "scan_type": "quick"}'
```

2. **Monitor Scan Progress**
```bash
curl http://localhost:8000/scan/{scan-id}
```

3. **View Vulnerabilities**
```bash
curl http://localhost:8000/vulnerabilities?severity=critical
```

4. **Generate Report**
```bash
curl -X POST http://localhost:8000/generate-report \
  -H "Content-Type: application/json" \
  -d '{"device_ids": ["id1", "id2"], "report_type": "pdf"}'
```

5. **Download Report**
```bash
curl http://localhost:8000/report/{report-id}/download -o report.pdf
```

---

## Rate Limits & Quotas

| Operation | Limit | Unit |
|-----------|-------|------|
| Scans | 5 | per minute |
| Report Generation | 10 | per day |
| Device Creation | 100 | per day |
| API Requests | 1000 | per hour |

---

## Support

For API support and issues:
- Documentation: http://localhost:8000/docs
- GitHub Issues: [repository-url]/issues
