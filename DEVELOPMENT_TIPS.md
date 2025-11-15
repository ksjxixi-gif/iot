# IOT SENTINEL - Development Tips & Best Practices

## Getting Started with Development

### Local Development Setup

**Option 1: Docker (Recommended)**
```bash
docker-compose up -d
# Everything runs in containers
# Automatic restart on changes (with --watch flag)
```

**Option 2: Manual Setup**
```bash
# Terminal 1 - Backend
cd backend
source venv/bin/activate
uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend
npm start

# Terminal 3 - Database (if not in Docker)
# Use your PostgreSQL installation
```

---

## Frontend Development Tips

### Styling with Styled Components

```javascript
// Good practice: Keep styles organized
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  
  @media (max-width: 768px) {
    padding: 10px;
  }
`;

// Use color constants
const COLORS = {
  primary: '#00d4ff',
  success: '#00ff88',
  error: '#FF0000',
};
```

### Adding New Pages

1. Create page component in `/frontend/src/pages/`
2. Add route in `/frontend/src/App.js`
3. Add navigation link in `/frontend/src/components/Navbar.js`
4. Use API service for data fetching

Example:
```javascript
import { Container } from '../styles/Global';
import { deviceAPI } from '../services/api';

export default function NewPage() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    deviceAPI.getAll().then(res => setData(res.data));
  }, []);
  
  return <Container>{/* JSX */}</Container>;
}
```

### Animations with Framer Motion

```javascript
import { motion } from 'framer-motion';

// Simple fade-in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>

// Staggered children
<motion.div
  variants={containerVariants}
  initial="hidden"
  animate="visible"
>
  <motion.div variants={itemVariants}>Item 1</motion.div>
  <motion.div variants={itemVariants}>Item 2</motion.div>
</motion.div>
```

---

## Backend Development Tips

### Adding New Endpoints

1. Define schema in `schemas.py`
2. Create endpoint in `main.py`
3. Add business logic in respective module
4. Document in docstring

Example:
```python
@app.post("/new-endpoint", response_model=ResponseSchema)
async def new_endpoint(request: RequestSchema, db: Session = Depends(get_db)):
    """
    Endpoint description
    
    Args:
        request: Request body
        db: Database session
    
    Returns:
        ResponseSchema
    """
    # Implementation
    return response
```

### Database Queries

```python
# Good: Use relationships
devices = db.query(Device).filter(Device.risk_score > 50).all()
for device in devices:
    vulns = device.vulnerabilities  # Lazy loaded

# Avoid N+1 queries
# Use join if fetching related data
devices = db.query(Device).join(Vulnerability).filter(
    Vulnerability.severity == 'critical'
).all()
```

### Error Handling

```python
try:
    # Risky operation
    result = perform_scan()
except NmapException as e:
    logger.error(f"Nmap scan failed: {str(e)}")
    raise HTTPException(status_code=500, detail="Scan failed")
except ValueError as e:
    logger.warning(f"Invalid input: {str(e)}")
    raise HTTPException(status_code=400, detail="Invalid request")
```

### Logging

```python
import logging

logger = logging.getLogger(__name__)

logger.debug("Detailed information for debugging")
logger.info("General informational messages")
logger.warning("Warning messages for potential issues")
logger.error("Error messages for serious problems")
```

---

## Testing

### Backend Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Create tests/test_api.py
from httpx import AsyncClient
from main import app

@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

# Run tests
pytest tests/ -v
```

### Frontend Testing

```bash
# Install testing library
npm install --save-dev @testing-library/react @testing-library/jest-dom

# Create __tests__/Home.test.js
import { render, screen } from '@testing-library/react';
import Home from '../pages/Home';

test('renders hero section', () => {
  render(<Home />);
  expect(screen.getByText(/IOT SENTINEL/i)).toBeInTheDocument();
});

# Run tests
npm test
```

---

## Performance Optimization

### Frontend Optimization

```javascript
// 1. Code Splitting with React.lazy
const Dashboard = React.lazy(() => import('./pages/Dashboard'));

// 2. Memoization
const MemoizedComponent = React.memo(MyComponent);

// 3. useCallback for functions
const handleClick = useCallback(() => {
  // Function
}, [dependencies]);

// 4. useMemo for expensive computations
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(a, b);
}, [a, b]);
```

### Backend Optimization

```python
# 1. Database query optimization
from sqlalchemy import select

# Use select() for better query building
stmt = select(Device).where(Device.risk_score > 50)
devices = db.execute(stmt).scalars().all()

# 2. Pagination
LIMIT = 100
devices = db.query(Device).offset(skip).limit(limit).all()

# 3. Caching (Future: Redis)
@cache.cached(timeout=300)
def get_statistics():
    # Expensive query
    return stats

# 4. Async operations
@app.post("/long-running")
async def long_running_task(background_tasks: BackgroundTasks):
    background_tasks.add_task(process_data)
    return {"status": "processing"}
```

---

## Common Issues & Solutions

### Issue: CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**
```python
# In backend config.py
ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Your frontend URL
]

# In FastAPI app
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Issue: Database Connection Failed
```
psycopg2.OperationalError: could not connect to server
```

**Solution:**
```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Verify connection string in .env
DATABASE_URL=postgresql://user:password@localhost:5432/db_name

# Test connection
python -c "from database import engine; engine.connect()"
```

### Issue: Port Already in Use
```
Address already in use
```

**Solution:**
```bash
# Find process using port
lsof -i :8000  # Unix/Mac
netstat -ano | findstr :8000  # Windows

# Kill process
kill -9 <PID>  # Unix/Mac
taskkill /PID <PID> /F  # Windows

# Or use different port
uvicorn main:app --port 8001
```

### Issue: Module Not Found
```
ModuleNotFoundError: No module named 'pydantic'
```

**Solution:**
```bash
# Activate virtual environment
source venv/bin/activate  # Unix/Mac
venv\Scripts\activate  # Windows

# Install requirements
pip install -r requirements.txt

# Or install specific package
pip install pydantic
```

---

## Code Style Guide

### Python Style (PEP 8)

```python
# Good
def calculate_risk_score(devices):
    """Calculate average risk score for devices."""
    scores = [d.risk_score for d in devices]
    return sum(scores) / len(scores) if scores else 0

# Bad
def calc_risk(d):  # Unclear names
    s=[x.score for x in d]  # No spaces
    return sum(s)/len(s)  # Low readability
```

### JavaScript/React Style

```javascript
// Good
export default function DeviceInventory() {
  const [devices, setDevices] = useState([]);
  const handleDelete = async (id) => {
    await deviceAPI.delete(id);
    setDevices(prev => prev.filter(d => d.id !== id));
  };
  return <div>{/* JSX */}</div>;
}

// Bad
export default function() {  // No name
  let devices = [];  // Use const
  function handleDelete(id) {  // Inconsistent style
    device.delete(id);
  }
}
```

---

## Debugging Tips

### Backend Debugging

```python
# Using print statements (development only)
print(f"Device data: {device_data}")

# Using logging
logger.debug(f"Processing device: {device.ip_address}")

# Using debugger
import pdb; pdb.set_trace()  # Python debugger
```

### Frontend Debugging

```javascript
// Console logging
console.log('Data:', data);
console.error('Error:', error);

// React DevTools
// Install browser extension for React debugging

// Network debugging
// Open Developer Tools → Network tab

// Element inspection
// F12 → Elements tab
```

---

## Git Workflow

### Commit Best Practices

```bash
# Good commit message
git commit -m "Add threat scoring algorithm for IoT devices"

# Bad commit message
git commit -m "fix stuff"
git commit -m "updates"

# Conventional Commits format
git commit -m "feat: add device inventory endpoint"
git commit -m "fix: correct CVSS score calculation"
git commit -m "docs: update API documentation"
git commit -m "test: add vulnerability detection tests"
```

### Branching Strategy

```bash
# Feature branch
git checkout -b feat/new-feature
# ... make changes ...
git commit -m "feat: describe feature"
git push origin feat/new-feature

# Bug fix branch
git checkout -b fix/bug-name
# ... fix bug ...
git push origin fix/bug-name

# Hotfix branch
git checkout -b hotfix/critical-fix
# ... fix critical issue ...
git push origin hotfix/critical-fix
```

---

## Documentation Best Practices

### Docstring Format

```python
def scan_network(network_range: str, scan_type: str = "quick") -> dict:
    """
    Scan a network range for IoT devices.
    
    Args:
        network_range: Network in CIDR notation (e.g., 192.168.1.0/24)
        scan_type: Type of scan - "quick" or "full"
    
    Returns:
        Dictionary containing scan results with device information
    
    Raises:
        ValueError: If network_range is invalid
        RuntimeError: If scan fails
    
    Examples:
        >>> results = scan_network("192.168.1.0/24", "quick")
        >>> print(results["hosts"])
    """
```

### Inline Comments

```javascript
// Bad: obvious comments
const x = 5;  // x equals 5

// Good: explains why
const SCAN_RATE_LIMIT = 5;  // Rate limit to prevent DDoS

// Good: complex logic explanation
// Calculate risk score using weighted formula:
// ports (25%) + protocols (35%) + vulns (30%) + services (10%)
const score = (ports * 0.25) + (protocols * 0.35) + ...
```

---

## Production Checklist

Before deploying to production:

- ✅ Change `SECRET_KEY` to strong value
- ✅ Update `ALLOWED_ORIGINS` to production domain
- ✅ Set `DEBUG=false`
- ✅ Use strong database credentials
- ✅ Enable HTTPS/TLS
- ✅ Set up logging aggregation
- ✅ Configure backups
- ✅ Test disaster recovery
- ✅ Monitor application performance
- ✅ Set up alerting

---

## Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [React Documentation](https://react.dev)
- [SQLAlchemy ORM](https://docs.sqlalchemy.org)
- [Styled Components](https://styled-components.com)
- [Framer Motion](https://www.framer.com/motion)
- [Docker Documentation](https://docs.docker.com)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
- [Nmap Documentation](https://nmap.org/book)

---

## Getting Help

1. **Check Documentation** → `/docs` folder
2. **Review Code Comments** → Inline documentation
3. **Check Examples** → Test files and sample code
4. **Review Logs** → Application and system logs
5. **Test Endpoints** → http://localhost:8000/docs (Swagger UI)

---

## Contributing Guidelines

1. Fork repository
2. Create feature branch: `git checkout -b feat/feature-name`
3. Make changes with meaningful commits
4. Write/update tests
5. Update documentation
6. Create pull request with description
7. Wait for code review

---

Happy Coding! 🚀
