@echo off
REM ====================================================================
REM  Start Market Analysis Pipeline + Flask API Server
REM  Windows Batch Script
REM ====================================================================

setlocal enabledelayedexpansion

echo.
echo ====================================================================
echo  RMIDT Market Analysis Pipeline Startup
echo ====================================================================
echo.

REM Check if we're in the right directory
if not exist "requirements.txt" (
    echo ERROR: requirements.txt not found. 
    echo Please run this script from d:\economy\ipfs_backend\
    echo.
    pause
    exit /b 1
)

echo [1/4] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)
echo OK - Python is available

echo.
echo [2/4] Checking dependencies...
python -c "import flask, flask_cors, dotenv, requests, yfinance, anthropic, openai, schedule" >nul 2>&1
if errorlevel 1 (
    echo WARNING: Some dependencies missing. Installing...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)
echo OK - All dependencies present

echo.
echo [3/4] Verifying .env file...
if not exist "..\\.env" (
    echo ERROR: .env file not found in d:\economy\
    echo Please copy .env.example to .env and fill in your API keys
    pause
    exit /b 1
)
echo OK - .env file found

echo.
echo [4/4] Starting system...
echo.
echo ====================================================================
echo  Starting Flask API Server + Market Analysis Pipeline
echo  API Server: http://localhost:5000
echo  
echo  Key Endpoints:
echo    GET  /api/analysis/status      - Pipeline status
echo    GET  /api/analysis/latest      - Latest analysis
echo    GET  /api/analysis/insights    - Market insights
echo    POST /api/analysis/run         - Run analysis now
echo    GET  /api/ipfs/entries         - All IPFS entries
echo.
echo  Press Ctrl+C to stop the server
echo ====================================================================
echo.

python app.py

pause
