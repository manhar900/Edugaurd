@echo off
echo Starting EduGuard Application...
echo.

echo Installing frontend dependencies...
call npm install

echo.
echo Starting backend server...
start cmd /k "cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo.
echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting frontend server...
start cmd /k "npm run dev"

echo.
echo Both servers are starting...
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000
echo.
pause