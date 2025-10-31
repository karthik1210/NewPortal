@echo off
echo Checking Go Installation Status...
echo.

echo 1. Checking if Go is already installed...
where go >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Go is already installed!
    go version
    echo.
    echo Go installation path:
    where go
    goto :start_system
) else (
    echo ✗ Go is not installed
)

echo.
echo 2. Checking if Go installer is available...
if exist "%USERPROFILE%\Downloads\go*.msi" (
    echo ✓ Go installer found in Downloads folder
    echo Please run the installer manually
) else (
    echo ✗ Go installer not found
    echo.
    echo Please follow these steps:
    echo 1. Go to https://golang.org/dl/
    echo 2. Download "go1.21.x.windows-amd64.msi"
    echo 3. Run the installer
    echo 4. Restart this script
    echo.
    echo Opening download page...
    start https://golang.org/dl/
)

echo.
echo After installing Go:
echo 1. Close this window
echo 2. Open a new Command Prompt or PowerShell
echo 3. Run this script again to verify installation
echo.
pause
exit /b 1

:start_system
echo.
echo 3. Go is installed! Starting the Insurance Portal system...
echo.
echo Starting database services...
docker-compose up -d postgres redis
if %errorlevel% neq 0 (
    echo Warning: Docker not available, continuing with Go backend only
)

echo.
echo Starting backend service...
cd backend\auth-service
echo Backend starting in new window...
start "Insurance Portal Backend" cmd /k "echo Starting Go backend... && go run main.go"
cd ..\..

echo.
echo ✓ System is starting up!
echo.
echo Access Points:
echo - Frontend: http://localhost:4200 (already running)
echo - Backend API: http://localhost:8080/health
echo.
echo Test Credentials:
echo - Patient ID: PAT001, Mobile: 9876543210
echo - Patient ID: PAT002, Mobile: 9876543211
echo.
echo Note: OTP codes will be displayed in the Backend window
echo.
pause
