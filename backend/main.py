"""
Main FastAPI Application - IOT SENTINEL Backend
"""
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.orm import Session
from datetime import datetime
import json
import logging
import uuid

from config import config
from database import get_db, engine, Base
from models import Device, Scan, Vulnerability, Report, Protocol
from schemas import (
    DeviceResponse, ScanRequest, ScanResponse, VulnerabilityResponse,
    ProtocolResponse, ReportRequest, ReportResponse, NetworkScanRequest
)
from scanner import nmap_scanner, protocol_analyzer, vulnerability_detector
from threat_scoring import threat_scorer, recommendation_engine

# Create database tables
Base.metadata.create_all(bind=engine)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title=config.API_TITLE,
    version=config.API_VERSION,
    description=config.API_DESCRIPTION
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== ROOT ENDPOINTS ====================

@app.get("/")
def root():
    """Root endpoint"""
    return {
        "name": "IOT SENTINEL API",
        "version": config.API_VERSION,
        "description": "IoT Security Scanning & Vulnerability Assessment",
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "IOT SENTINEL Backend"
    }

# ==================== DEVICE ENDPOINTS ====================

@app.get("/devices", response_model=list[DeviceResponse])
def get_all_devices(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    """Get all scanned devices"""
    devices = db.query(Device).offset(skip).limit(limit).all()
    return devices

@app.get("/devices/{device_id}", response_model=DeviceResponse)
def get_device(device_id: str, db: Session = Depends(get_db)):
    """Get specific device details"""
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    return device

@app.post("/devices", response_model=DeviceResponse)
def create_device(ip_address: str, mac_address: str = None, hostname: str = None, 
                  device_type: str = None, db: Session = Depends(get_db)):
    """Create a new device record"""
    existing = db.query(Device).filter(Device.ip_address == ip_address).first()
    if existing:
        raise HTTPException(status_code=400, detail="Device already exists")
    
    device = Device(
        ip_address=ip_address,
        mac_address=mac_address,
        hostname=hostname,
        device_type=device_type
    )
    db.add(device)
    db.commit()
    db.refresh(device)
    return device

@app.delete("/devices/{device_id}")
def delete_device(device_id: str, db: Session = Depends(get_db)):
    """Delete a device and its associated data"""
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    
    # Delete related records
    db.query(Scan).filter(Scan.device_id == device_id).delete()
    db.query(Vulnerability).filter(Vulnerability.device_id == device_id).delete()
    db.query(Protocol).filter(Protocol.device_id == device_id).delete()
    
    db.delete(device)
    db.commit()
    
    return {"message": "Device deleted successfully"}

# ==================== SCANNING ENDPOINTS ====================

@app.post("/scan-network", response_model=ScanResponse)
async def scan_network(request: NetworkScanRequest, background_tasks: BackgroundTasks, 
                       db: Session = Depends(get_db)):
    """
    Scan an IoT network for devices and vulnerabilities
    Endpoint: POST /scan-network
    """
    try:
        logger.info(f"Starting network scan on {request.network_range}")
        
        # Create scan record
        scan_id = str(uuid.uuid4())
        scan = Scan(
            id=scan_id,
            device_id=scan_id,  # Placeholder for network scan
            scan_type="network",
            status="running"
        )
        db.add(scan)
        db.commit()
        
        # Run scan in background
        background_tasks.add_task(
            _execute_network_scan,
            scan_id, request.network_range, request.scan_type, request.ports, db
        )
        
        return {
            "id": scan_id,
            "device_id": scan_id,
            "scan_type": "network",
            "status": "running",
            "created_at": datetime.utcnow()
        }
    
    except Exception as e:
        logger.error(f"Scan failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/scan-device/{ip_address}", response_model=ScanResponse)
async def scan_device(ip_address: str, background_tasks: BackgroundTasks,
                      scan_type: str = "full", db: Session = Depends(get_db)):
    """
    Scan a specific IoT device
    Endpoint: POST /scan-device/{ip_address}
    """
    try:
        logger.info(f"Starting device scan on {ip_address}")
        
        # Get or create device
        device = db.query(Device).filter(Device.ip_address == ip_address).first()
        if not device:
            device = Device(ip_address=ip_address)
            db.add(device)
            db.commit()
            db.refresh(device)
        
        # Create scan record
        scan_id = str(uuid.uuid4())
        scan = Scan(
            id=scan_id,
            device_id=device.id,
            scan_type=scan_type,
            status="running"
        )
        db.add(scan)
        db.commit()
        
        # Run scan in background
        background_tasks.add_task(
            _execute_device_scan,
            scan_id, device.id, ip_address, scan_type, db
        )
        
        return {
            "id": scan_id,
            "device_id": device.id,
            "scan_type": scan_type,
            "status": "running",
            "created_at": datetime.utcnow()
        }
    
    except Exception as e:
        logger.error(f"Device scan failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/scan/{scan_id}", response_model=ScanResponse)
def get_scan(scan_id: str, db: Session = Depends(get_db)):
    """Get scan status and results"""
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    return {
        "id": scan.id,
        "device_id": scan.device_id,
        "scan_type": scan.scan_type,
        "status": scan.status,
        "results": scan.results,
        "created_at": scan.created_at
    }

# ==================== VULNERABILITY ENDPOINTS ====================

@app.get("/vulnerabilities", response_model=list[VulnerabilityResponse])
def get_vulnerabilities(device_id: str = None, severity: str = None, 
                       db: Session = Depends(get_db)):
    """Get vulnerabilities with optional filters"""
    query = db.query(Vulnerability)
    
    if device_id:
        query = query.filter(Vulnerability.device_id == device_id)
    
    if severity:
        query = query.filter(Vulnerability.severity == severity)
    
    return query.all()

@app.get("/vulnerabilities/{vulnerability_id}", response_model=VulnerabilityResponse)
def get_vulnerability(vulnerability_id: str, db: Session = Depends(get_db)):
    """Get specific vulnerability details"""
    vuln = db.query(Vulnerability).filter(Vulnerability.id == vulnerability_id).first()
    if not vuln:
        raise HTTPException(status_code=404, detail="Vulnerability not found")
    return vuln

# ==================== PROTOCOL ENDPOINTS ====================

@app.get("/protocols", response_model=list[ProtocolResponse])
def get_protocols(device_id: str = None, db: Session = Depends(get_db)):
    """Get detected protocols"""
    query = db.query(Protocol)
    if device_id:
        query = query.filter(Protocol.device_id == device_id)
    return query.all()

@app.get("/analyze-protocols/{device_id}")
def analyze_protocols(device_id: str, db: Session = Depends(get_db)):
    """Analyze protocols for a specific device"""
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    
    protocols = db.query(Protocol).filter(Protocol.device_id == device_id).all()
    return {
        "device_id": device_id,
        "protocols": [
            {
                "protocol_name": p.protocol_name,
                "port": p.port,
                "version": p.version,
                "encryption": p.encryption,
                "auth_required": p.auth_required,
                "risk_level": p.risk_level,
                "anomalies": p.anomalies
            }
            for p in protocols
        ]
    }

# ==================== REPORT ENDPOINTS ====================

@app.post("/generate-report", response_model=ReportResponse)
async def generate_report(request: ReportRequest, background_tasks: BackgroundTasks,
                         db: Session = Depends(get_db)):
    """
    Generate security assessment report
    Endpoint: POST /generate-report
    """
    try:
        # Validate devices exist
        devices = db.query(Device).filter(Device.id.in_(request.device_ids)).all()
        if len(devices) != len(request.device_ids):
            raise HTTPException(status_code=404, detail="Some devices not found")
        
        report_id = str(uuid.uuid4())
        
        # Run report generation in background
        background_tasks.add_task(
            _generate_report_background,
            report_id, request.device_ids, request.report_type, db
        )
        
        # Create report record
        report = Report(
            id=report_id,
            device_ids=request.device_ids,
            report_type=request.report_type,
            overall_risk_score=0,
            total_devices=len(devices),
            total_vulnerabilities=0
        )
        db.add(report)
        db.commit()
        
        return {
            "id": report_id,
            "overall_risk_score": 0,
            "total_devices": len(devices),
            "total_vulnerabilities": 0,
            "generated_at": datetime.utcnow()
        }
    
    except Exception as e:
        logger.error(f"Report generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/report/{report_id}")
def get_report(report_id: str, db: Session = Depends(get_db)):
    """Get generated report"""
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    return {
        "id": report.id,
        "overall_risk_score": report.overall_risk_score,
        "total_devices": report.total_devices,
        "total_vulnerabilities": report.total_vulnerabilities,
        "summary": report.summary,
        "recommendations": report.recommendations,
        "generated_at": report.generated_at
    }

@app.get("/report/{report_id}/download")
def download_report(report_id: str, db: Session = Depends(get_db)):
    """Download report as PDF or JSON"""
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    if not report.file_path:
        raise HTTPException(status_code=404, detail="Report file not generated yet")
    
    return FileResponse(report.file_path, media_type="application/pdf" if report.report_type == "pdf" else "application/json")

# ==================== STATISTICS ENDPOINTS ====================

@app.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):
    """Get overall security statistics"""
    total_devices = db.query(Device).count()
    total_vulnerabilities = db.query(Vulnerability).count()
    critical_vulns = db.query(Vulnerability).filter(
        Vulnerability.severity == "critical"
    ).count()
    high_vulns = db.query(Vulnerability).filter(
        Vulnerability.severity == "high"
    ).count()
    
    # Risk distribution
    avg_risk_score = db.query(Device).with_entities(
        db.func.avg(Device.risk_score)
    ).scalar() or 0
    
    return {
        "total_devices": total_devices,
        "total_vulnerabilities": total_vulnerabilities,
        "critical_vulnerabilities": critical_vulns,
        "high_vulnerabilities": high_vulns,
        "average_risk_score": float(avg_risk_score),
        "timestamp": datetime.utcnow().isoformat()
    }

# ==================== BACKGROUND TASKS ====================

def _execute_network_scan(scan_id: str, network: str, scan_type: str, ports: str, db: Session):
    """Execute network scan in background"""
    try:
        logger.info(f"Executing network scan on {network}")
        
        # Run Nmap scan
        ports = ports or "common"
        results = nmap_scanner.scan_network(network, ports)
        
        if "error" in results:
            scan = db.query(Scan).filter(Scan.id == scan_id).first()
            if scan:
                scan.status = "failed"
                scan.error_message = results["error"]
                db.commit()
            return
        
        # Process results and create device records
        for host, host_info in results.get("hosts", {}).items():
            device = db.query(Device).filter(Device.ip_address == host).first()
            if not device:
                device = Device(ip_address=host)
                db.add(device)
                db.flush()
            
            # Update device info
            device.open_ports = host_info.get("open_ports", [])
            
            # Analyze protocols
            services = host_info.get("services", {})
            protocols = protocol_analyzer.analyze_protocols(services)
            device.protocols = [p["protocol_name"] for p in protocols]
            
            # Detect vulnerabilities
            vulns = vulnerability_detector.detect_vulnerabilities(
                protocols, host_info.get("open_ports", []), services
            )
            
            for vuln in vulns:
                v = Vulnerability(
                    device_id=device.id,
                    title=vuln["title"],
                    description=vuln.get("description"),
                    severity=vuln["severity"],
                    cvss_score=vuln.get("cvss_score"),
                    affected_port=vuln.get("affected_port"),
                    affected_service=vuln.get("affected_service"),
                    remediation=vuln.get("remediation")
                )
                db.add(v)
            
            # Store protocols
            for protocol in protocols:
                p = Protocol(
                    device_id=device.id,
                    protocol_name=protocol["protocol_name"],
                    port=protocol["port"],
                    version=protocol.get("version"),
                    encryption=protocol.get("encryption"),
                    auth_required=protocol.get("auth_required", False),
                    risk_level=protocol.get("risk_level", "medium")
                )
                db.add(p)
            
            # Calculate risk score
            device_data = {
                "open_ports": host_info.get("open_ports", []),
                "protocols": protocols,
                "vulnerabilities": vulns,
                "services": services
            }
            device.risk_score = threat_scorer.calculate_device_risk_score(device_data)
            device.last_scan = datetime.utcnow()
            
            db.add(device)
        
        # Update scan
        scan = db.query(Scan).filter(Scan.id == scan_id).first()
        if scan:
            scan.status = "completed"
            scan.results = results
            scan.completed_at = datetime.utcnow()
        
        db.commit()
        logger.info(f"Network scan completed: {scan_id}")
    
    except Exception as e:
        logger.error(f"Network scan error: {str(e)}")
        scan = db.query(Scan).filter(Scan.id == scan_id).first()
        if scan:
            scan.status = "failed"
            scan.error_message = str(e)
            db.commit()

def _execute_device_scan(scan_id: str, device_id: str, ip_address: str, 
                        scan_type: str, db: Session):
    """Execute device scan in background"""
    try:
        logger.info(f"Executing device scan on {ip_address}")
        
        # Run Nmap scan
        ports = "1-65535" if scan_type == "full" else "common"
        results = nmap_scanner.scan_host(ip_address, ports, aggressive=(scan_type == "full"))
        
        if "error" in results:
            scan = db.query(Scan).filter(Scan.id == scan_id).first()
            if scan:
                scan.status = "failed"
                scan.error_message = results["error"]
                db.commit()
            return
        
        device = db.query(Device).filter(Device.id == device_id).first()
        if device:
            # Update device from Nmap results
            host_data = results.get(ip_address, {})
            device.open_ports = host_data.get("open_ports", [])
            device.os_info = ", ".join([os["name"] for os in host_data.get("os_detection", [])])
            
            # Analyze protocols
            services = host_data.get("services", {})
            protocols = protocol_analyzer.analyze_protocols(services)
            device.protocols = [p["protocol_name"] for p in protocols]
            
            # Delete old vulnerabilities
            db.query(Vulnerability).filter(Vulnerability.device_id == device_id).delete()
            
            # Detect vulnerabilities
            vulns = vulnerability_detector.detect_vulnerabilities(
                protocols, host_data.get("open_ports", []), services
            )
            
            for vuln in vulns:
                v = Vulnerability(
                    device_id=device_id,
                    title=vuln["title"],
                    description=vuln.get("description"),
                    severity=vuln["severity"],
                    cvss_score=vuln.get("cvss_score"),
                    affected_port=vuln.get("affected_port"),
                    affected_service=vuln.get("affected_service"),
                    remediation=vuln.get("remediation")
                )
                db.add(v)
            
            # Delete old protocols
            db.query(Protocol).filter(Protocol.device_id == device_id).delete()
            
            # Store protocols
            for protocol in protocols:
                p = Protocol(
                    device_id=device_id,
                    protocol_name=protocol["protocol_name"],
                    port=protocol["port"],
                    version=protocol.get("version"),
                    encryption=protocol.get("encryption"),
                    auth_required=protocol.get("auth_required", False),
                    risk_level=protocol.get("risk_level", "medium")
                )
                db.add(p)
            
            # Calculate risk score
            device_data = {
                "open_ports": host_data.get("open_ports", []),
                "protocols": protocols,
                "vulnerabilities": vulns,
                "services": services
            }
            device.risk_score = threat_scorer.calculate_device_risk_score(device_data)
            device.last_scan = datetime.utcnow()
            
            db.add(device)
            db.commit()
        
        # Update scan
        scan = db.query(Scan).filter(Scan.id == scan_id).first()
        if scan:
            scan.status = "completed"
            scan.results = results
            scan.completed_at = datetime.utcnow()
            db.add(scan)
            db.commit()
        
        logger.info(f"Device scan completed: {scan_id}")
    
    except Exception as e:
        logger.error(f"Device scan error: {str(e)}")
        scan = db.query(Scan).filter(Scan.id == scan_id).first()
        if scan:
            scan.status = "failed"
            scan.error_message = str(e)
            db.commit()

def _generate_report_background(report_id: str, device_ids: list, report_type: str, db: Session):
    """Generate report in background"""
    try:
        devices = db.query(Device).filter(Device.id.in_(device_ids)).all()
        vulnerabilities = db.query(Vulnerability).filter(
            Vulnerability.device_id.in_(device_ids)
        ).all()
        
        # Calculate overall risk score
        device_scores = [d.risk_score for d in devices]
        overall_score = sum(device_scores) / len(device_scores) if device_scores else 0
        
        # Prepare summary
        severity_counts = {
            "critical": len([v for v in vulnerabilities if v.severity == "critical"]),
            "high": len([v for v in vulnerabilities if v.severity == "high"]),
            "medium": len([v for v in vulnerabilities if v.severity == "medium"]),
            "low": len([v for v in vulnerabilities if v.severity == "low"]),
        }
        
        # Get recommendations
        all_recommendations = []
        for device in devices:
            device_data = {
                "risk_score": device.risk_score,
                "open_ports": device.open_ports or [],
                "protocols": device.protocols or [],
            }
            device_vulns = [v for v in vulnerabilities if v.device_id == device.id]
            recs = recommendation_engine.generate_recommendations(device_data, device_vulns)
            all_recommendations.extend(recs)
        
        # Remove duplicates
        all_recommendations = list(set(all_recommendations))[:15]
        
        # Update report
        report = db.query(Report).filter(Report.id == report_id).first()
        if report:
            report.overall_risk_score = overall_score
            report.total_vulnerabilities = len(vulnerabilities)
            report.summary = severity_counts
            report.recommendations = all_recommendations
            
            # TODO: Generate PDF/JSON file
            
            db.add(report)
            db.commit()
        
        logger.info(f"Report generation completed: {report_id}")
    
    except Exception as e:
        logger.error(f"Report generation error: {str(e)}")
        report = db.query(Report).filter(Report.id == report_id).first()
        if report:
            report.summary = {"error": str(e)}
            db.commit()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
