# RMIDT
(Real-Time Market Information and Decision Twin)

## Architecture

RMIDT is a full-stack intelligence system composed of two completely isolated layers:

### `frontend/` (React + Vite)
- **UI Components:** `src/components/` (Flat structure, one file per component)
- **Hooks:** `src/hooks/` (Data fetching and caching state, e.g. `useMarketData`)
- **API:** `src/api/` (All fetch calls and external services)
- **Utils:** `src/utils/` (Pure functions and data assemblers)
- **Constants:** `src/constants/` (Static configuration)

*Note: The frontend contains no backend business logic. It relies purely on the APIs.*

### `backend/` (FastAPI + Python)
- **API:** `backend/api/` (FastAPI routing logic)
- **Services:** `backend/services/` (Core business logic, reasoning engines, prediction generation)
- **Data Pipeline:** `backend/data_pipeline/` (Scheduled ingestion from FRED, Market, World Bank)
- **Models:** `backend/models/` (Database schemas and data classes)
- **Backtests:** `backend/backtests/` (Historical replay configurations)
- **DB:** `backend/db/` (Database connections and migrations)

## Setup

1. Start frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. Start backend (WIP):
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn api.main:app --reload
   ```
