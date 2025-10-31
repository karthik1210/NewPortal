@echo off
echo Starting Insurance Portal System...

echo.
echo 1. Starting Database Services...
docker-compose up -d postgres redis
if %errorlevel% neq 0 (
    echo Docker not available, please install Docker Desktop
    echo Alternative: Install Go and run backend manually
    pause
    exit /b 1
)

echo.
echo 2. Waiting for database to be ready...
timeout /t 10 /nobreak > nul

echo.
echo 3. Starting Backend Service...
cd backend\auth-service
start "Backend Service" cmd /k "go run main.go"
cd ..\..

echo.
echo 4. Frontend is already running on port 4200
echo.
echo System is starting up...
echo.
echo Access Points:
echo - Frontend: http://localhost:4200
echo - Backend API: http://localhost:8080/health
echo.
echo Test Credentials:
echo - Patient ID: PAT001, Mobile: 9876543210
echo - Patient ID: PAT002, Mobile: 9876543211
echo - Patient ID: PAT003, Mobile: 9876543212
echo.
echo Note: OTP codes will be displayed in the Backend Service window
echo.
pause
