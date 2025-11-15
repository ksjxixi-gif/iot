from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

# Device Schemas
class DeviceBase(BaseModel):
    ip_address: str
    mac_address: Optional[str] = None
    hostname: Optional[str] = None
    device_type: Optional[str] = None

class DeviceCreate(DeviceBase):
    pass

class DeviceResponse(DeviceBase):
    id: str
    os_info: Optional[str] = None
    manufacturer: Optional[str] = None
    open_ports: Optional[List[Dict[str, Any]]] = None
    protocols: Optional[List[str]] = None
    risk_score: float
    last_scan: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Scan Schemas
class ScanRequest(BaseModel):
    target: str  # IP address or CIDR range
    scan_type: str = "full"  # "quick", "full", "protocol", "vulnerability"

class ScanResponse(BaseModel):
    id: str
    device_id: str
    scan_type: str
    status: str
    results: Optional[Dict[str, Any]] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Vulnerability Schemas
class VulnerabilityResponse(BaseModel):
    id: str
    cve_id: Optional[str] = None
    title: str
    description: Optional[str] = None
    severity: str
    cvss_score: Optional[float] = None
    affected_port: Optional[int] = None
    affected_service: Optional[str] = None
    remediation: Optional[str] = None
    detected_at: datetime
    
    class Config:
        from_attributes = True

# Protocol Schemas
class ProtocolResponse(BaseModel):
    id: str
    protocol_name: str
    port: int
    version: Optional[str] = None
    encryption: Optional[str] = None
    auth_required: bool
    risk_level: str
    
    class Config:
        from_attributes = True

# Report Schemas
class ReportRequest(BaseModel):
    device_ids: List[str]
    report_type: str = "json"  # "json" or "pdf"

class ReportResponse(BaseModel):
    id: str
    overall_risk_score: float
    total_devices: int
    total_vulnerabilities: int
    summary: Optional[Dict[str, Any]] = None
    recommendations: Optional[List[str]] = None
    generated_at: datetime
    
    class Config:
        from_attributes = True

# Network Scan Request
class NetworkScanRequest(BaseModel):
    network_range: str  # e.g., "192.168.1.0/24"
    scan_type: str = "quick"  # "quick" or "full"
    ports: Optional[str] = None  # e.g., "22,80,443,8080" or "1-65535"
