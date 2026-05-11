# IPFS Backend

Python-based IPFS module for the Economy Dashboard.

## Features

- **IPFS Entry Management**: Create, store, retrieve, and verify ledger entries
- **Content Addressing**: Generate content identifiers (CIDs) for data integrity
- **REST API**: Flask-based API for React frontend integration
- **Ledger Statistics**: Track verification rates and entry counts
- **CORS Support**: Seamless integration with React frontend

## Installation

1. Navigate to the ipfs_backend directory
2. Install dependencies:

```bash
pip install -r requirements.txt
```

## Usage

### Start the API Server

```bash
python app.py
```

The API will be available at `http://localhost:5000`

### API Endpoints

- `GET /api/health` - Health check
- `GET /api/ipfs/entries` - Get all entries
- `GET /api/ipfs/entries/verified` - Get verified entries only
- `POST /api/ipfs/entries` - Create new entry
- `GET /api/ipfs/entries/<id>` - Get specific entry
- `POST /api/ipfs/entries/<id>/verify` - Verify an entry
- `GET /api/ipfs/stats` - Get ledger statistics
- `GET /api/ipfs/ledger` - Export complete ledger

## Integration with React

The IpfsLedger component in the React app can be configured to fetch data from these endpoints instead of using hardcoded data.

Example:

```javascript
useEffect(() => {
  fetch('http://localhost:5000/api/ipfs/entries')
    .then(res => res.json())
    .then(data => setEntries(data.data));
}, []);
```
