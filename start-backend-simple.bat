@echo off
echo Starting Insurance Portal Backend...
echo.

cd backend\auth-service

echo Checking for Go installation...
go version >nul 2>&1
if %errorlevel% neq 0 (
    echo Go not found in PATH. Trying common installation paths...
    
    if exist "C:\Program Files\Go\bin\go.exe" (
        echo Found Go in Program Files. Adding to PATH temporarily...
        set PATH=%PATH%;C:\Program Files\Go\bin
        "C:\Program Files\Go\bin\go.exe" version
    ) else if exist "C:\Go\bin\go.exe" (
        echo Found Go in C:\Go. Adding to PATH temporarily...
        set PATH=%PATH%;C:\Go\bin
        "C:\Go\bin\go.exe" version
    ) else (
        echo Go not found. Please install Go from https://golang.org/dl/
        echo After installation, restart this script.
        pause
        exit /b 1
    )
) else (
    echo Go is available in PATH
    go version
)

echo.
echo Setting up environment...
if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
)

echo.
echo Installing Go dependencies...
go mod tidy

echo.
echo Starting backend service on port 8080...
echo.
echo *** IMPORTANT: OTP codes will be displayed here ***
echo *** Keep this window open to see OTP codes ***
echo.
go run main.go

pause
