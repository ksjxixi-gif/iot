# Threat Scoring Algorithm - IOT SENTINEL

## Overview

The threat scoring system calculates risk scores for IoT devices based on multiple security factors. Scores range from 0 (lowest risk) to 100 (highest risk).

## Scoring Factors

### 1. Open Ports (25% Weight)

**Formula:**
```
score = min(20, port_count * 1.5) + critical_ports * 15 + high_risk_ports * 8
```

**Critical Ports** (15 points each):
- 23 (Telnet)
- 69 (TFTP)
- 21 (FTP)
- 3389 (RDP)
- 5900 (VNC)
- 3306 (MySQL)
- 5432 (PostgreSQL)
- 27017 (MongoDB)

**High-Risk Ports** (8 points each):
- 22 (SSH)
- 80 (HTTP)
- 8080 (HTTP Alt)
- 1883 (MQTT)
- 5683 (CoAP)

### 2. Protocol Risk (35% Weight)

**Protocol Risk Levels:**
- Critical: 100 points
- High: 75 points (unencrypted protocols like unencrypted MQTT)
- Medium: 50 points
- Low: 25 points

**Risky Protocols:**
- MQTT (unencrypted): HIGH
- CoAP (UDP-based): HIGH
- HTTP (unencrypted): HIGH
- Telnet: CRITICAL
- SSH: MEDIUM

**Calculation:**
```
avg_protocol_risk = Σ(protocol_risks) / protocol_count
score = avg_protocol_risk + (protocol_count * 5)
```

### 3. Vulnerability Severity (30% Weight)

**Severity Weights:**
- Critical: 30 points each
- High: 20 points each
- Medium: 10 points each
- Low: 5 points each

**Total Score:**
```
vulnerability_score = Σ(severity_weights)
```

### 4. Service Criticality (10% Weight)

**Critical Services Scoring:**
- SSH: 15 points
- FTP: 20 points
- Telnet: 30 points
- HTTP: 15 points
- HTTPS: 5 points
- RDP: 25 points
- VNC: 20 points
- Samba: 15 points
- NFS: 20 points

## Overall Risk Calculation

```
overall_score = 
  (open_ports_score * 0.25) +
  (protocol_risk_score * 0.35) +
  (vulnerability_score * 0.30) +
  (service_criticality_score * 0.10)

final_score = clamp(overall_score, 0, 100)
```

## Risk Categories

| Score Range | Category | Action |
|-------------|----------|--------|
| 0-20 | INFO | Monitor |
| 20-40 | LOW | Review |
| 40-60 | MEDIUM | Assess |
| 60-80 | HIGH | Remediate |
| 80-100 | CRITICAL | Isolate & Fix |

## Color Coding

| Score | Color | Hex Code |
|-------|-------|----------|
| 0-20 | Blue | #00BFFF |
| 20-40 | Green | #90EE90 |
| 40-60 | Yellow | #FFD700 |
| 60-80 | Orange | #FF6B00 |
| 80-100 | Red | #FF0000 |

## Example Calculations

### Example 1: Router with Critical Issues

**Device Data:**
- Open Ports: 22, 23, 80, 443, 8080 (5 ports)
- Protocols: SSH (medium), Telnet (critical), HTTP (high)
- Vulnerabilities: 1 critical, 2 high

**Scoring:**

1. **Open Ports Score:**
   - Base: min(20, 5 * 1.5) = 7.5
   - Telnet (port 23): +15
   - SSH (port 22): +8
   - HTTP (port 80): +8
   - Total: 7.5 + 15 + 8 + 8 = 38.5

2. **Protocol Risk Score:**
   - Telnet: 100
   - SSH: 50
   - HTTP: 75
   - Average: (100 + 50 + 75) / 3 = 75
   - Penalty: 3 * 5 = 15
   - Total: 75 + 15 = 90

3. **Vulnerability Score:**
   - 1 Critical: 30
   - 2 High: 40
   - Total: 70

4. **Service Criticality:**
   - SSH: 15
   - Telnet: 30
   - Total: 45

**Final Calculation:**
```
score = (38.5 * 0.25) + (90 * 0.35) + (70 * 0.30) + (45 * 0.10)
      = 9.625 + 31.5 + 21 + 4.5
      = 66.625 ≈ 67 (HIGH RISK)
```

### Example 2: Secure Camera

**Device Data:**
- Open Ports: 443 (1 port)
- Protocols: HTTPS (low risk)
- Vulnerabilities: None

**Scoring:**

1. **Open Ports Score:**
   - Base: 1 * 1.5 = 1.5
   - Total: 1.5

2. **Protocol Risk Score:**
   - HTTPS: 25
   - No penalty (1 protocol)
   - Total: 25

3. **Vulnerability Score:**
   - Total: 0

4. **Service Criticality:**
   - Total: 0

**Final Calculation:**
```
score = (1.5 * 0.25) + (25 * 0.35) + (0 * 0.30) + (0 * 0.10)
      = 0.375 + 8.75 + 0 + 0
      = 9.125 ≈ 9 (INFO/LOW RISK)
```

## Recommendations Based on Score

### Score 0-20 (INFO)
- Monitor for changes
- Maintain current security posture
- Regular scanning recommended

### Score 20-40 (LOW)
- Review configurations
- Update firmware if available
- Implement basic security measures

### Score 40-60 (MEDIUM)
- Conduct security assessment
- Apply security patches
- Enable authentication
- Network segmentation recommended

### Score 60-80 (HIGH)
- Immediate remediation required
- Isolate from critical networks
- Apply all available patches
- Implement strong access controls
- Consider device replacement if unmaintained

### Score 80-100 (CRITICAL)
- Emergency remediation
- Immediate isolation required
- Potential compromise investigation
- Full forensic analysis
- Emergency incident response

## Algorithm Improvements (Future)

- Machine learning for anomaly detection
- Historical trend analysis
- Peer comparison scoring
- Compliance mapping (CVSS v3.1)
- Industry-specific baselines
- Real-time threat intelligence integration
