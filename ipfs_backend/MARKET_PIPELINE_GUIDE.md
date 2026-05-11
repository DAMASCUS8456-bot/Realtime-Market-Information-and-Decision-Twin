# Market Analysis Pipeline - Setup & Usage Guide

## Overview

The Market Analysis Pipeline automatically:
1. **Fetches** market data every 15 minutes from 8+ data sources
2. **Analyzes** the data using Claude and OpenAI AI models
3. **Stores** results immutably on IPFS
4. **Exposes** results via REST API endpoints

## Installation

### Step 1: Install Dependencies

```powershell
cd d:\economy\ipfs_backend
pip install -r requirements.txt
```

### Step 2: Verify .env File

Make sure your `.env` file in `d:\economy\` is properly configured with all API keys:

```
ALPHA_VANTAGE_API_KEY=your_key
MARKETSTACK_API_KEY=your_key
FINNHUB_API_KEY=your_key
FRED_API_KEY=your_key
BLS_API_KEY=your_key
NEWSAPI_KEY=your_key
EXCHANGERATE_API_KEY=your_key
COINCAP_API_KEY=your_key
ANTHROPIC_API_KEY=your_key
OPENAI_API_KEY=your_key
PIPELINE_INTERVAL_MINUTES=15
```

## Running the System

### Option 1: Run Everything (Recommended)

```powershell
cd d:\economy\ipfs_backend
python app.py
```

This starts:
- Flask API server on `http://localhost:5000`
- Market Analysis Pipeline (auto-starts on first API request)
- IPFS entry storage

### Option 2: Test Individual Modules

**Test Data Fetcher:**
```powershell
cd d:\economy\ipfs_backend
python data_fetcher.py
```

**Test AI Analyzer:**
```powershell
cd d:\economy\ipfs_backend
python ai_analyzer.py
```

**Test Pipeline Scheduler:**
```powershell
cd d:\economy\ipfs_backend
python market_pipeline.py
```

## API Endpoints

### Pipeline Status & Control

**Get Pipeline Status**
```
GET /api/analysis/status
```
Response:
```json
{
  "success": true,
  "data": {
    "is_running": true,
    "execution_count": 5,
    "interval_minutes": 15,
    "status": "active"
  }
}
```

**Run Analysis Immediately**
```
POST /api/analysis/run
```
Triggers an analysis run right now (doesn't wait for 15-minute interval)

### Market Analysis Data

**Get All Analysis Entries**
```
GET /api/analysis/entries
```

**Get Latest Analysis**
```
GET /api/analysis/latest
```

**Get Market Insights**
```
GET /api/analysis/insights
```
Returns aggregated insights from the latest analysis

**Get Specific Analysis Entry**
```
GET /api/analysis/entries/{entry_id}
```

## Data Sources

### Market Data
- **S&P 500, NASDAQ, DAX, KSE-100, Nikkei 225** (via yfinance)
- **Alpha Vantage** - stocks, forex, commodities
- **MarketStack** - global stock market data
- **Finnhub** - financial news + real-time data

### Economic Data
- **FRED** - Federal Reserve indicators (GDP, CPI, unemployment)
- **Bureau of Labor Statistics** - employment, wage data
- **World Bank API** - global economic indicators

### News
- **NewsAPI** - 150k+ sources
- **GNews, TheNewsAPI, Currents** - backup news aggregation
- **Reuters via RapidAPI** - financial news

### Crypto
- **CoinCap** - real-time crypto prices + sentiment

### Currency
- **ExchangeRate-API** - 160+ currencies including PKR

## AI Analysis

### Claude Analysis
Uses Anthropic Claude to:
- Identify market trends and patterns
- Assess risk levels (Low/Medium/High/Critical)
- Highlight contagion risks
- Provide actionable insights
- Rate market sentiment (-100 to +100)

### OpenAI GPT-4 Analysis
Runs parallel GPT-4 analysis for:
- Consensus validation
- Alternative perspectives
- Comprehensive risk assessment

### Result Aggregation
- Combines insights from both AI models
- Confidence scoring
- Consensus identification

## Data Storage

All analysis results are stored as IPFS entries with:
- Immutable content addressing (CID)
- Verification tracking
- Timestamp records
- Entry metadata

### IPFS Entry Structure
```
{
  "id": "uuid",
  "timestamp": "2024-01-15T09:00:00Z",
  "type": "market_analysis",
  "preview": "Market Analysis #1",
  "data": {
    "market_data_summary": {...},
    "ai_insights": {...},
    "analyses_run": 2
  },
  "cid": "QmXXXXXX...",
  "verified": false
}
```

## Execution Flow

```
Every 15 Minutes:
    ↓
[Data Fetcher]
├─ Stock prices (S&P500, indices)
├─ Forex rates
├─ Commodities
├─ Latest news
├─ Crypto data
└─ Economic indicators
    ↓
[Market Data Summary]
    ↓
[AI Analysis Engine]
├─ Claude Analysis
└─ OpenAI Analysis
    ↓
[Results Aggregation]
    ↓
[IPFS Storage]
    ↓
[API Endpoints Available]
```

## Monitoring & Logs

The system logs to console with timestamps. Look for:

```
INFO - PIPELINE EXECUTION #1
INFO - Fetching market data...
INFO - Running AI analysis...
INFO - Saving to IPFS...
INFO - PIPELINE EXECUTION COMPLETED SUCCESSFULLY
```

## Configuration

Edit `.env` to customize:

```
# Pipeline interval (minutes)
PIPELINE_INTERVAL_MINUTES=15

# Flask settings
API_HOST=0.0.0.0
API_PORT=8000

# Logging
LOG_LEVEL=INFO
```

## Troubleshooting

### API Key Issues
- Check `.env` file exists in `d:\economy\`
- Verify all API keys are correctly copied
- Test individual data fetchers first

### Network Issues
- Ensure stable internet connection
- Some APIs have rate limits (e.g., Alpha Vantage: 25 req/day)
- Check firewall/proxy settings

### AI Analysis Fails
- Verify OpenAI and Anthropic API keys are active
- Check API rate limits
- Test with `python ai_analyzer.py`

### Pipeline Not Starting
- Check logs for errors
- Verify requirements installed: `pip list`
- Try running Python files individually

## Performance Optimization

- Pipeline runs async in background thread
- Data fetches are parallelized where possible
- IPFS entries cached in memory
- API responses limited to necessary fields

## Security Notes

⚠️ **Never commit `.env` to GitHub** - it's in `.gitignore`

- Store API keys in `.env` locally only
- Use `.env.example` as template
- Rotate API keys regularly
- Don't share logs containing sensitive data
