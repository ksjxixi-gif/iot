import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Database Configuration
    DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/iot_sentinel")
    
    # API Configuration
    API_TITLE = "IOT SENTINEL API"
    API_VERSION = "1.0.0"
    API_DESCRIPTION = "Security scanning and vulnerability assessment API for IoT devices"
    
    # Scanning Configuration
    NMAP_TIMEOUT = 300
    MAX_THREADS = 10
    SCAN_RATE_LIMIT = 5  # requests per minute
    
    # Security
    SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
    ALGORITHM = "HS256"
    
    # CORS
    ALLOWED_ORIGINS = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ]
    
    # Shodan API (optional)
    SHODAN_API_KEY = os.getenv("SHODAN_API_KEY", "")
    
    # CVE Database URL
    CVE_DATABASE_URL = "https://nvd.nist.gov/feeds/json/cve/1.1/nvdcve-1.1-2024.json.gz"

config = Config()
