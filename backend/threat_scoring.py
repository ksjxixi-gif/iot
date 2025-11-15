"""
Threat Scoring Algorithm for IoT Devices
Calculates risk scores based on multiple factors
"""
from typing import Dict, List, Any
import logging

logger = logging.getLogger(__name__)

class ThreatScorer:
    """Calculate threat/risk scores for IoT devices"""
    
    def __init__(self):
        # Weights for different risk factors (should sum to 1.0)
        self.weights = {
            "open_ports": 0.25,
            "protocol_risk": 0.35,
            "vulnerability_severity": 0.30,
            "service_criticality": 0.10,
        }
    
    def calculate_device_risk_score(self, device_data: Dict[str, Any]) -> float:
        """
        Calculate overall risk score for a device (0-100)
        
        Args:
            device_data: Device information including ports, protocols, vulnerabilities
        
        Returns:
            Risk score from 0 (lowest) to 100 (highest)
        """
        score_components = {
            "open_ports": self._score_open_ports(device_data.get("open_ports", [])),
            "protocol_risk": self._score_protocol_risk(device_data.get("protocols", [])),
            "vulnerability_severity": self._score_vulnerabilities(device_data.get("vulnerabilities", [])),
            "service_criticality": self._score_services(device_data.get("services", {})),
        }
        
        # Calculate weighted score
        overall_score = sum(
            score_components[factor] * self.weights[factor]
            for factor in self.weights.keys()
        )
        
        # Log component breakdown
        logger.debug(f"Risk score breakdown: {score_components}")
        
        return min(100, max(0, overall_score))  # Clamp between 0-100
    
    def _score_open_ports(self, open_ports: List[int]) -> float:
        """Score risk based on number and type of open ports"""
        if not open_ports:
            return 0
        
        # Critical ports that increase risk significantly
        critical_ports = {23, 69, 21, 3389, 5900, 3306, 5432, 27017}
        high_risk_ports = {22, 80, 8080, 3000, 5000, 9090, 1883, 5683}
        
        score = 0
        port_count = len(open_ports)
        
        # Base score on number of ports
        score += min(20, port_count * 1.5)
        
        # Add for critical ports
        critical_found = sum(1 for p in open_ports if p in critical_ports)
        score += critical_found * 15
        
        # Add for high-risk ports
        high_risk_found = sum(1 for p in open_ports if p in high_risk_ports)
        score += high_risk_found * 8
        
        return min(100, score)
    
    def _score_protocol_risk(self, protocols: List[Dict[str, Any]]) -> float:
        """Score risk based on detected protocols"""
        if not protocols:
            return 0
        
        risk_map = {
            "critical": 100,
            "high": 75,
            "medium": 50,
            "low": 25,
        }
        
        # Average risk of all protocols
        total_risk = sum(
            risk_map.get(p.get("risk_level", "medium"), 50)
            for p in protocols
        )
        
        avg_risk = total_risk / len(protocols) if protocols else 0
        
        # Penalize if multiple risky protocols
        protocol_count_penalty = min(25, len(protocols) * 5)
        
        return min(100, avg_risk + protocol_count_penalty)
    
    def _score_vulnerabilities(self, vulnerabilities: List[Dict[str, Any]]) -> float:
        """Score risk based on detected vulnerabilities"""
        if not vulnerabilities:
            return 0
        
        severity_weights = {
            "critical": 30,
            "high": 20,
            "medium": 10,
            "low": 5,
        }
        
        # Calculate weighted vulnerability score
        total_score = 0
        for vuln in vulnerabilities:
            severity = vuln.get("severity", "medium").lower()
            total_score += severity_weights.get(severity, 10)
        
        # Cap at 100 but ensure presence of vulnerabilities is reflected
        return min(100, total_score)
    
    def _score_services(self, services: Dict[str, Any]) -> float:
        """Score risk based on criticality of detected services"""
        if not services:
            return 0
        
        critical_services = {
            "ssh": 15,
            "ftp": 20,
            "telnet": 30,
            "http": 15,
            "https": 5,
            "rdp": 25,
            "vnc": 20,
            "samba": 15,
            "nfs": 20,
        }
        
        score = 0
        for port, service_info in services.items():
            service_name = service_info.get("name", "").lower()
            
            for crit_service, crit_score in critical_services.items():
                if crit_service in service_name:
                    score += crit_score
                    break
        
        return min(100, score)
    
    def get_risk_category(self, score: float) -> str:
        """Convert numeric risk score to category"""
        if score >= 80:
            return "CRITICAL"
        elif score >= 60:
            return "HIGH"
        elif score >= 40:
            return "MEDIUM"
        elif score >= 20:
            return "LOW"
        else:
            return "INFO"
    
    def get_risk_color(self, score: float) -> str:
        """Get color code for risk visualization"""
        category = self.get_risk_category(score)
        color_map = {
            "CRITICAL": "#FF0000",
            "HIGH": "#FF6B00",
            "MEDIUM": "#FFD700",
            "LOW": "#90EE90",
            "INFO": "#00BFff",
        }
        return color_map.get(category, "#CCCCCC")

class RecommendationEngine:
    """Generate security recommendations based on findings"""
    
    REMEDIATION_TEMPLATES = {
        "Unauthenticated MQTT Broker": [
            "Enable MQTT authentication with strong credentials",
            "Implement access control lists (ACLs)",
            "Use TLS/SSL encryption (port 8883)",
            "Isolate MQTT broker in secure network segment",
        ],
        "Unencrypted HTTP Communication": [
            "Migrate to HTTPS/TLS",
            "Implement HTTP Strict Transport Security (HSTS)",
            "Use valid SSL/TLS certificates",
            "Disable HTTP if not required",
        ],
        "Telnet Service Enabled": [
            "Disable Telnet immediately",
            "Use SSH for remote management",
            "Update device firmware to remove Telnet",
            "Restrict management access to authorized networks",
        ],
        "Open FTP Service": [
            "Disable FTP in favor of SFTP",
            "If FTP required, use explicit FTP over TLS",
            "Change default credentials",
            "Restrict FTP access to trusted networks",
        ],
    }
    
    def generate_recommendations(self, 
                                device_data: Dict[str, Any],
                                vulnerabilities: List[Dict[str, Any]]) -> List[str]:
        """
        Generate actionable security recommendations
        
        Args:
            device_data: Device information
            vulnerabilities: List of detected vulnerabilities
        
        Returns:
            List of recommendations
        """
        recommendations = []
        
        # Device-level recommendations
        risk_score = device_data.get("risk_score", 0)
        if risk_score >= 80:
            recommendations.append("CRITICAL: Immediately isolate this device and perform emergency remediation")
            recommendations.append("Conduct detailed vulnerability assessment and penetration testing")
        
        # Vulnerability-based recommendations
        for vuln in vulnerabilities:
            title = vuln.get("title", "")
            
            # Add generic recommendations from templates
            if title in self.REMEDIATION_TEMPLATES:
                recommendations.extend(self.REMEDIATION_TEMPLATES[title])
            else:
                # Add generic remediation
                remediation = vuln.get("remediation", "")
                if remediation:
                    recommendations.append(remediation)
        
        # Network-level recommendations
        open_ports = device_data.get("open_ports", [])
        if len(open_ports) > 10:
            recommendations.append("Disable unnecessary services to reduce attack surface")
            recommendations.append("Implement network segmentation using VLANs")
        
        # Protocol-based recommendations
        protocols = device_data.get("protocols", [])
        unencrypted_protocols = [p for p in protocols if p.get("risk_level") == "high"]
        if unencrypted_protocols:
            recommendations.append("Encrypt all network communications using TLS/DTLS")
            recommendations.append("Monitor protocol usage for anomalies")
        
        # General best practices
        recommendations.extend([
            "Implement network monitoring and intrusion detection",
            "Keep firmware and software updated",
            "Implement strong authentication mechanisms",
            "Use network segmentation for IoT devices",
            "Establish incident response procedures",
        ])
        
        # Remove duplicates while preserving order
        seen = set()
        unique_recommendations = []
        for rec in recommendations:
            if rec not in seen:
                seen.add(rec)
                unique_recommendations.append(rec)
        
        return unique_recommendations[:15]  # Return top 15 recommendations

# Initialize engines
threat_scorer = ThreatScorer()
recommendation_engine = RecommendationEngine()
