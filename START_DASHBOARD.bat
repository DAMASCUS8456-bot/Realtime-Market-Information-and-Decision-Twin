@echo off
REM Economy Dashboard - Startup Script

echo.
echo ====================================
echo Economy Dashboard - Full Stack Start
echo ====================================
echo.

echo Starting Python IPFS Backend on port 5000...
echo.

REM Navigate to ipfs_backend
cd ipfs_backend


REM Start the backend server
echo Backend server starting...
start cmd /k "..\.venv\Scripts\python.exe app.py"

REM Wait a bit for backend to start
timeout /t 2 /nobreak

echo.
echo Backend started on http://localhost:5000
echo.
echo Starting React Frontend on port 5173...
echo.

REM Navigate back to root and start React dev server
cd ..
start cmd /k npm run dev

echo.
echo ====================================
echo Startup Complete!
echo ====================================
echo.
echo React Frontend: http://localhost:5173
echo Python Backend: http://localhost:5000
echo.
echo Press any key to continue...
pause
