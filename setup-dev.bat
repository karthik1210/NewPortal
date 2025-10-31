@echo off
echo Setting up Insurance Portal Development Environment...

echo.
echo 1. Installing Frontend Dependencies...
cd frontend\patient-portal
call npm install
if %errorlevel% neq 0 (
    echo Failed to install frontend dependencies
    exit /b 1
)

echo.
echo 2. Installing Backend Dependencies...
cd ..\..\backend\auth-service
go mod tidy
if %errorlevel% neq 0 (
    echo Failed to install backend dependencies
    exit /b 1
)

echo.
echo 3. Setting up environment files...
cd ..\..
if not exist "backend\auth-service\.env" (
    copy "backend\auth-service\.env.example" "backend\auth-service\.env"
    echo Created backend .env file
)

echo.
echo 4. Starting Docker services (PostgreSQL and Redis)...
docker-compose up -d postgres redis
if %errorlevel% neq 0 (
    echo Failed to start Docker services
    echo Please make sure Docker is installed and running
    exit /b 1
)

echo.
echo Waiting for database to be ready...
timeout /t 10 /nobreak > nul

echo.
echo Setup complete! You can now:
echo 1. Start the backend: cd backend\auth-service && go run main.go
echo 2. Start the frontend: cd frontend\patient-portal && npm start
echo 3. Or use Docker: docker-compose up
echo.
echo Frontend will be available at: http://localhost:4200
echo Backend API will be available at: http://localhost:8080
echo.
pause
