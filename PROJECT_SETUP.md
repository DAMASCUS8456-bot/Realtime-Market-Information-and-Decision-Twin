# Economy Dashboard - Complete Setup Guide

## Project Structure

```
economy/
├── src/
│   ├── App.jsx           # Main React dashboard component (16 components, 1500+ lines)
│   ├── main.jsx          # React entry point
│   └── index.css         # Global styles
├── index.html            # HTML root
├── package.json          # React dependencies
├── vite.config.js        # Vite configuration
├── ipfs_backend/         # Python IPFS backend
│   ├── __init__.py
│   ├── ipfs_manager.py   # Core IPFS logic
│   ├── app.py            # Flask API server
│   ├── requirements.txt   # Python dependencies
│   └── README.md         # Backend documentation
└── RMIDT_Project_Document.docx  # Project specifications
```

## Quick Start

### Option A: React Frontend Only (No Python Backend)

```bash
cd d:\economy
npm run dev
# Visit http://localhost:5173
```

The app will work with hardcoded IPFS data. This is suitable for UI testing and development.

### Option B: Full Stack (React + Python Backend)

#### Step 1: Start Python Backend

```powershell
# Install Python dependencies (one-time)
cd d:\economy\ipfs_backend
pip install -r requirements.txt

# Start the API server (keep running in separate terminal)
python app.py
# Server runs at http://localhost:5000
```

#### Step 2: Start React Frontend (in another terminal)

```powershell
cd d:\economy
npm run dev
# Visit http://localhost:5173
```

The app will automatically connect to the Python backend for IPFS data. If the backend is unavailable, it falls back to hardcoded data.

## Features

### React Dashboard (Frontend)
- **16 Interactive Components**: TickerBar, Sidebar, RegimeMap, MetricCard, SparklineCard, ReasoningFeed, ConfidenceGauge, PredictionCard, StressShockSelector, IntensitySlider, CascadeChart, ContagionGraph, IpfsLedger, BacktestRow, LiveMetrics, and more
- **7 Module Layouts**: GlobalOverview, ReasoningBrain, PredictionEngine, StressSimulator, ContagionMap, ImmunityLedger, AccuracyScorecard
- **Live Simulation**: Real-time data updates with glimmer effects, confidence drift, and IPFS entry generation
- **Interactive Elements**: Expandable cards, animated transitions, hover tooltips
- **Dark Theme**: Professional 15-color design system

### Python IPFS Backend
- **Entry Management**: Create, store, retrieve, and verify ledger entries
- **Content Addressing**: Generate content identifiers (CIDs) for data integrity
- **REST API**: 8 endpoints for full IPFS functionality
- **Ledger Statistics**: Track verification rates and entry counts
- **CORS Support**: Seamless React integration

## API Endpoints

All endpoints return JSON:

```
GET    /api/health                    - Health check
GET    /api/ipfs/entries              - Get all entries
GET    /api/ipfs/entries/verified     - Get verified entries only
POST   /api/ipfs/entries              - Create new entry
GET    /api/ipfs/entries/<id>         - Get specific entry
POST   /api/ipfs/entries/<id>/verify  - Verify an entry
GET    /api/ipfs/stats                - Get ledger statistics
GET    /api/ipfs/ledger               - Export complete ledger
```

## Configuration

### React Frontend
- **Dev Server**: Port 5173
- **API Base URL**: http://localhost:5000 (configurable in src/App.jsx)
- **Build Output**: dist/
- **Hot Reload**: Enabled by default

### Python Backend
- **Server**: Port 5000
- **CORS**: Enabled for all origins
- **Debug Mode**: Enabled by default
- **Database**: In-memory (entries reset on server restart)

## Development Workflow

### Making Changes to React

1. Edit src/App.jsx or component files
2. Vite hot reload will automatically refresh the browser
3. No build step needed during development

### Making Changes to Python Backend

1. Edit ipfs_backend/ipfs_manager.py or app.py
2. Flask development server auto-reloads on file changes
3. Changes take effect on next request

## Production Deployment

### Frontend Build
```bash
cd d:\economy
npm run build
# Output: dist/
```

### Backend Deployment
```bash
cd d:\economy\ipfs_backend
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## Troubleshooting

### React App Won't Connect to Backend
- Ensure Python backend is running on port 5000
- Check browser console for CORS errors
- Verify firewall isn't blocking port 5000
- App will fall back to hardcoded data if backend unavailable

### Port Already in Use
```powershell
# Find process using port
netstat -ano | findstr :5000
netstat -ano | findstr :5173

# Kill process (replace PID)
taskkill /PID <PID> /F
```

### Dependencies Installation Issues
```bash
# React
cd d:\economy
npm install --force

# Python
cd ipfs_backend
pip install --upgrade -r requirements.txt
```

## Technologies Used

### Frontend
- React 18.2.0
- Vite 5.0.0
- Recharts 2.10.0 (charts)
- Lucide React 0.294.0 (icons)
- CSS inline styles

### Backend
- Python 3.7+
- Flask 2.3.0
- Flask-CORS 4.0.0

## Performance Notes

- React app optimized with inline styles (no Tailwind)
- Python backend in-memory storage (fast, suitable for prototypes)
- API calls cached on frontend with 20s refresh interval
- Total bundle size: ~250KB (React)
- Initial load time: ~2 seconds (5173), ~500ms (5000)

## Support & Documentation

- React Component Spec: See src/App.jsx comments
- Python API Docs: See ipfs_backend/app.py docstrings
- IPFS Module: See ipfs_backend/ipfs_manager.py docstrings

## Next Steps

1. **Data Persistence**: Consider replacing in-memory storage with SQLite or PostgreSQL
2. **Real IPFS**: Integrate with actual IPFS nodes using py-ipfs-api
3. **Authentication**: Add user authentication and API key management
4. **Real Data**: Replace hardcoded constants with actual economic data sources
5. **WebSocket**: Upgrade from polling to real-time updates
