"""
IoT Network Scanning Engine
Integrates Nmap for network discovery and port scanning
"""
try:
    import nmap
except ImportError:
    # Fallback if nmap not installed
    nmap = None

import json
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime
import asyncio
from config import config

logger = logging.getLogger(__name__)

class NmapScanner:
    """Nmap scanning wrapper"""
    
    def __init__(self):
        if nmap is None:
            raise ImportError("python-nmap not installed. Install with: pip install python-nmap")
        self.nm = nmap.PortScanner()
        self.timeout = config.NMAP_TIMEOUT
    
    def scan_host(self, target: str, ports: str = "1-65535", aggressive: bool = False) -> Dict[str, Any]:
        """
        Scan a single host
        
        Args:
            target: IP address or hostname
            ports: Port range to scan (default: common ports)
            aggressive: Enable aggressive scanning (OS detection, version detection)
        
        Returns:
            Dictionary with scan results
        """
        try:
            # Default arguments for basic scan
            arguments = "-sV -sC"  # Service version detection, default NSE scripts
            
            if aggressive:
                arguments = "-sV -sC -O -A"  # Add OS detection and aggressive
            
            # Limit ports if not specified
            if ports == "common":
                ports = "22,80,443,8080,8443,3389,5900,3306,5432,27017,1883,5683"
            
            logger.info(f"Starting Nmap scan on {target} with ports {ports}")
            self.nm.scan(target, ports, arguments=arguments, timeout=self.timeout)
            
            results = self._parse_nmap_results()
            return results
        
        except Exception as e:
            logger.error(f"Nmap scan failed: {str(e)}")
            return {"error": str(e), "status": "failed"}
    
    def scan_network(self, network: str, ports: str = "common") -> Dict[str, Any]:
        """
        Scan an entire network range
        
        Args:
            network: Network range in CIDR notation (e.g., 192.168.1.0/24)
            ports: Ports to scan
        
        Returns:
            Dictionary with scan results
        """
        try:
            logger.info(f"Starting network scan on {network}")
            arguments = "-sn"  # Ping scan to discover hosts first
            self.nm.scan(network, arguments=arguments, timeout=self.timeout)
            
            # Get all discovered hosts
            hosts = [host for host in self.nm.all_hosts() if self.nm[host].state() == 'up']
            
            # Now scan each host for open ports
            results = {"hosts": {}, "network": network, "timestamp": datetime.utcnow().isoformat()}
            
            for host in hosts:
                port_scan_args = "-sV -sC"
                self.nm.scan(host, ports, arguments=port_scan_args, timeout=self.timeout)
                results["hosts"][host] = self._parse_nmap_results()
            
            return results
        
        except Exception as e:
            logger.error(f"Network scan failed: {str(e)}")
            return {"error": str(e), "status": "failed"}
    
    def _parse_nmap_results(self) -> Dict[str, Any]:
        """Parse Nmap scan results into structured format"""
        results = {}
        
        for host in self.nm.all_hosts():
            if self.nm[host].state() == 'up':
                host_info = {
                    "status": self.nm[host].state(),
                    "open_ports": [],
                    "services": {},
                    "os_detection": [],
                    "hostnames": self.nm[host].hostnames()
                }
                
                # Extract open ports and services
                for proto in self.nm[host].all_protocols():
                    ports = self.nm[host][proto].keys()
                    for port in sorted(ports):
                        port_state = self.nm[host][proto][port]['state']
                        if port_state == 'open':
                            service_info = self.nm[host][proto][port]
                            host_info["open_ports"].append(port)
                            host_info["services"][str(port)] = {
                                "state": port_state,
                                "name": service_info.get('name', 'unknown'),
                                "product": service_info.get('product', 'unknown'),
                                "version": service_info.get('version', 'unknown'),
                                "extrainfo": service_info.get('extrainfo', '')
                            }
                
                # Extract OS detection
                if 'osmatch' in self.nm[host]:
                    for osmatch in self.nm[host]['osmatch']:
                        host_info["os_detection"].append({
                            "name": osmatch['name'],
                            "accuracy": osmatch['accuracy']
                        })
                
                results[host] = host_info
        
        return results

class ProtocolAnalyzer:
    """Analyze IoT communication protocols"""
    
    COMMON_IOT_PROTOCOLS = {
        1883: ("MQTT", "Message Queuing Telemetry Transport"),
        5683: ("CoAP", "Constrained Application Protocol"),
        8883: ("MQTT/TLS", "MQTT over TLS"),
        5684: ("CoAP/DTLS", "CoAP over DTLS"),
        502: ("Modbus", "Modbus TCP"),
        44818: ("EtherCAT", "EtherCAT Protocol"),
        20000: ("DNP3", "Distributed Network Protocol"),
        9600: ("KNX", "KNX Protocol"),
    }
    
    def analyze_protocols(self, services: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Analyze detected services and identify protocols
        
        Args:
            services: Dictionary of services detected on host
        
        Returns:
            List of identified protocols with risk assessment
        """
        protocols = []
        
        for port_str, service_info in services.items():
            port = int(port_str)
            service_name = service_info.get('name', '').lower()
            product = service_info.get('product', '').lower()
            version = service_info.get('version', '')
            
            # Identify protocol
            protocol_name = None
            if port in self.COMMON_IOT_PROTOCOLS:
                protocol_name = self.COMMON_IOT_PROTOCOLS[port][0]
            elif 'mqtt' in service_name or 'mqtt' in product:
                protocol_name = "MQTT"
            elif 'coap' in service_name or 'coap' in product:
                protocol_name = "CoAP"
            elif 'http' in service_name:
                protocol_name = "HTTP" if port != 443 else "HTTPS"
            elif 'modbus' in service_name:
                protocol_name = "Modbus"
            
            if protocol_name:
                risk_level = self._assess_protocol_risk(protocol_name, port, version)
                protocols.append({
                    "protocol_name": protocol_name,
                    "port": port,
                    "version": version,
                    "service": service_info.get('name', 'unknown'),
                    "product": product,
                    "risk_level": risk_level,
                    "auth_required": self._check_auth_requirement(protocol_name),
                    "encryption": self._detect_encryption(port, protocol_name)
                })
        
        return protocols
    
    def _assess_protocol_risk(self, protocol: str, port: int, version: str) -> str:
        """Assess risk level of detected protocol"""
        risky_protocols = {
            "MQTT": "medium" if port == 1883 else "low",  # Unencrypted MQTT is risky
            "CoAP": "high" if port == 5683 else "medium",  # UDP-based, no built-in security
            "HTTP": "high",  # Unencrypted
            "Modbus": "high",  # No built-in security
            "Telnet": "critical",  # Unencrypted credentials
        }
        
        return risky_protocols.get(protocol, "medium")
    
    def _check_auth_requirement(self, protocol: str) -> bool:
        """Check if protocol typically requires authentication"""
        auth_required = ["SSH", "Telnet", "RDP", "HTTP"]
        return protocol in auth_required
    
    def _detect_encryption(self, port: int, protocol: str) -> Optional[str]:
        """Detect encryption type"""
        encrypted_ports = {
            443: "TLS",
            8443: "TLS",
            5684: "DTLS",
            8883: "TLS",
            22: "SSH",
        }
        
        return encrypted_ports.get(port, None)

class VulnerabilityDetector:
    """Detect vulnerabilities based on services and CVEs"""
    
    KNOWN_VULNERABILITIES = {
        "MQTT": [
            {
                "title": "Unauthenticated MQTT Broker",
                "severity": "high",
                "description": "MQTT broker accepting connections without authentication",
                "remediation": "Enable authentication and TLS/SSL encryption"
            }
        ],
        "HTTP": [
            {
                "title": "Unencrypted HTTP Communication",
                "severity": "high",
                "description": "HTTP protocol detected, data transmitted in cleartext",
                "remediation": "Use HTTPS/TLS instead of HTTP"
            }
        ],
        "Telnet": [
            {
                "title": "Telnet Service Enabled",
                "severity": "critical",
                "description": "Telnet allows remote access with unencrypted credentials",
                "remediation": "Disable Telnet and use SSH instead"
            }
        ],
    }
    
    def detect_vulnerabilities(self, protocols: List[Dict[str, Any]], 
                              open_ports: List[int], services: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Detect vulnerabilities from protocols and services
        
        Args:
            protocols: List of detected protocols
            open_ports: List of open ports
            services: Services detected
        
        Returns:
            List of vulnerabilities
        """
        vulnerabilities = []
        
        for protocol in protocols:
            protocol_name = protocol['protocol_name']
            if protocol_name in self.KNOWN_VULNERABILITIES:
                for vuln in self.KNOWN_VULNERABILITIES[protocol_name]:
                    vuln_record = {
                        **vuln,
                        "affected_port": protocol['port'],
                        "affected_service": protocol['service'],
                        "cvss_score": self._calculate_cvss_score(vuln['severity']),
                    }
                    vulnerabilities.append(vuln_record)
        
        # Check for common weak ports
        weak_ports = {
            23: {"title": "Telnet Service", "severity": "critical"},
            69: {"title": "TFTP Service", "severity": "high"},
            161: {"title": "SNMP Service", "severity": "medium"},
        }
        
        for port in open_ports:
            if port in weak_ports:
                vulnerabilities.append({
                    **weak_ports[port],
                    "description": f"Insecure service detected on port {port}",
                    "affected_port": port,
                    "affected_service": services.get(str(port), {}).get('name', 'unknown'),
                    "remediation": f"Disable or restrict access to port {port}",
                    "cvss_score": self._calculate_cvss_score(weak_ports[port]['severity']),
                })
        
        return vulnerabilities
    
    def _calculate_cvss_score(self, severity: str) -> float:
        """Convert severity to CVSS score"""
        severity_map = {
            "critical": 9.0,
            "high": 7.5,
            "medium": 5.0,
            "low": 3.0,
        }
        return severity_map.get(severity, 5.0)

# Initialize scanners
nmap_scanner = NmapScanner()
protocol_analyzer = ProtocolAnalyzer()
vulnerability_detector = VulnerabilityDetector()
