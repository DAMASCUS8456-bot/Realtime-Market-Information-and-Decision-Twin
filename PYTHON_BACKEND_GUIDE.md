# Python IPFS Backend - Quick Start

## Installation

```powershell
# Navigate to backend directory
cd d:\economy\ipfs_backend

# Install dependencies
pip install -r requirements.txt
```

## Start the Server

```powershell
cd d:\economy\ipfs_backend
python app.py
```

The server will start on **http://localhost:5000** with debug mode enabled.

## Features

### Core IPFS Manager (`ipfs_manager.py`)
- **IPFSEntry**: Data class for ledger entries with ID, timestamp, type, preview, CID, verification status
- **IPFSManager**: Main class managing entries, verification, and CID generation
- **Functions**: `add_entry()`, `get_entry()`, `verify_entry()`, `create_entry()`, `get_all_entries()`, `export_ledger()`

### Flask API (`app.py`)
- 8 REST endpoints for IPFS operations
- CORS enabled for React frontend integration
- Error handling with JSON responses
- Health check endpoint

## API Endpoints

### Get All Entries
```
GET /api/ipfs/entries
Response: { success: true, data: [...], count: 4 }
```

### Create New Entry
```
POST /api/ipfs/entries
Body: { type: "shock_event", preview: "Event description", data: {...} }
Response: { success: true, data: {...}, message: "Entry created successfully" }
```

### Verify Entry
```
POST /api/ipfs/entries/{id}/verify
Response: { success: true, data: { entry_id: "...", verified: true } }
```

### Get Statistics
```
GET /api/ipfs/stats
Response: { success: true, data: { total_entries: 4, verified_entries: 3, verification_rate: 75 } }
```

### Export Ledger
```
GET /api/ipfs/ledger
Response: { success: true, data: { entries: [...], verified_count: 3, total_count: 4, verification_rate: 75, exported_at: "..." } }
```

## Integration with React

The React frontend automatically fetches data from the Python backend:

```javascript
// In src/App.jsx - IpfsLedger component
const IPFS_API_URL = 'http://localhost:5000/api/ipfs';

useEffect(() => {
  const fetchEntries = async () => {
    try {
      const response = await fetch(`${IPFS_API_URL}/entries`);
      const data = await response.json();
      if (data.success) setEntries(data.data);
    } catch (error) {
      // Falls back to hardcoded entries if backend unavailable
    }
  };
  fetchEntries();
}, []);
```

## Data Model

### Entry Structure
```python
{
  "id": "uuid-string",
  "timestamp": "2024-01-15T09:00:00Z",
  "type": "shock_event|market_data|contagion_trace|prediction_model",
  "preview": "Human readable description",
  "cid": "QmXXXXXXXXXXXXXX...",
  "verified": true|false
}
```

### CID Generation
- Content hash based on SHA-256
- Format: `Qm` + first 18 characters of hash digest
- Example: `QmTIFS3ShhakX7Zk8kkX1T`

## Development

### Modify Entry Schema
Edit `ipfs_manager.py` - `IPFSEntry` dataclass to add new fields.

### Add New Endpoints
Edit `app.py` - add `@app.route()` decorated functions.

### Change Port
Edit `app.py` last line:
```python
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=8000)  # Change 5000 to 8000
```
Then update React frontend to match.

## Troubleshooting

### ImportError: No module named 'flask'
```powershell
pip install -r requirements.txt
```

### Port 5000 Already in Use
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### CORS Errors in React
- Ensure Flask-CORS is installed: `pip list | find "flask-cors"`
- Backend must be running before React app connects
- Check both servers are running on correct ports

## Production Deployment

### Using Gunicorn (Linux/Mac)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Using Waitress (Windows)
```powershell
pip install waitress
waitress-serve --port=5000 app:app
```

### Using Docker
Create `Dockerfile`:
```dockerfile
FROM python:3.11
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```

Then:
```bash
docker build -t ipfs-backend .
docker run -p 5000:5000 ipfs-backend
```

## Next Steps

1. **Database Integration**: Replace in-memory storage with SQLite/PostgreSQL
2. **Real IPFS**: Integrate `ipfshttpclient` for actual IPFS nodes
3. **Authentication**: Add API keys and user management
4. **Validation**: Add input validation and error handling
5. **Logging**: Implement comprehensive logging
6. **Caching**: Add Redis for performance optimization
