from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base
import uuid

class Device(Base):
    """IoT Device Model"""
    __tablename__ = "devices"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    ip_address = Column(String(45), unique=True, nullable=False)
    mac_address = Column(String(17), nullable=True)
    hostname = Column(String(255), nullable=True)
    device_type = Column(String(100), nullable=True)  # e.g., "Camera", "Router", "Sensor"
    os_info = Column(String(255), nullable=True)
    manufacturer = Column(String(255), nullable=True)
    open_ports = Column(JSON, nullable=True)  # List of open ports with services
    protocols = Column(JSON, nullable=True)  # Detected protocols (MQTT, CoAP, HTTP, etc.)
    risk_score = Column(Float, default=0.0)
    last_scan = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    scans = relationship("Scan", back_populates="device")
    vulnerabilities = relationship("Vulnerability", back_populates="device")
    protocols = relationship("Protocol", back_populates="device")

class Scan(Base):
    """Network Scan Record"""
    __tablename__ = "scans"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id = Column(String(36), ForeignKey("devices.id"), nullable=False)
    scan_type = Column(String(50), nullable=False)  # "nmap", "protocol", "vulnerability"
    status = Column(String(20), default="pending")  # pending, running, completed, failed
    results = Column(JSON, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    device = relationship("Device", back_populates="scans")

class Vulnerability(Base):
    """Vulnerability Record"""
    __tablename__ = "vulnerabilities"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id = Column(String(36), ForeignKey("devices.id"), nullable=False)
    cve_id = Column(String(20), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    severity = Column(String(20), nullable=False)  # "critical", "high", "medium", "low"
    cvss_score = Column(Float, nullable=True)
    affected_port = Column(Integer, nullable=True)
    affected_service = Column(String(100), nullable=True)
    remediation = Column(Text, nullable=True)
    detected_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    device = relationship("Device", back_populates="vulnerabilities")

class Report(Base):
    """Security Assessment Report"""
    __tablename__ = "reports"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_ids = Column(JSON, nullable=False)  # Array of scanned device IDs
    report_type = Column(String(20), nullable=False)  # "json", "pdf"
    overall_risk_score = Column(Float, nullable=False)
    total_devices = Column(Integer, nullable=False)
    total_vulnerabilities = Column(Integer, nullable=False)
    summary = Column(JSON, nullable=True)  # Summary statistics
    recommendations = Column(JSON, nullable=True)  # Array of recommendations
    generated_at = Column(DateTime, default=datetime.utcnow)
    file_path = Column(String(500), nullable=True)  # Path to generated report file

class Protocol(Base):
    """Detected Protocol Analysis"""
    __tablename__ = "protocols"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id = Column(String(36), ForeignKey("devices.id"), nullable=False)
    protocol_name = Column(String(50), nullable=False)  # MQTT, CoAP, HTTP, HTTPS, etc.
    port = Column(Integer, nullable=False)
    version = Column(String(50), nullable=True)
    anomalies = Column(JSON, nullable=True)  # Detected anomalies
    encryption = Column(String(50), nullable=True)  # Encryption type used
    auth_required = Column(Boolean, default=False)
    risk_level = Column(String(20), default="low")
    analyzed_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    device = relationship("Device", back_populates="protocols")
