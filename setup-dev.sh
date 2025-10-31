#!/bin/bash

echo "Setting up Insurance Portal Development Environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "Docker is not running. Please start Docker and try again."
    exit 1
fi

echo ""
echo "1. Installing Frontend Dependencies..."
cd frontend/patient-portal
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "2. Installing Backend Dependencies..."
cd ../../backend/auth-service
go mod tidy
if [ $? -ne 0 ]; then
    echo "Failed to install backend dependencies"
    exit 1
fi

echo ""
echo "3. Setting up environment files..."
cd ../..
if [ ! -f "backend/auth-service/.env" ]; then
    cp "backend/auth-service/.env.example" "backend/auth-service/.env"
    echo "Created backend .env file"
fi

echo ""
echo "4. Starting Docker services (PostgreSQL and Redis)..."
docker-compose up -d postgres redis
if [ $? -ne 0 ]; then
    echo "Failed to start Docker services"
    exit 1
fi

echo ""
echo "Waiting for database to be ready..."
sleep 10

echo ""
echo "Setup complete! You can now:"
echo "1. Start the backend: cd backend/auth-service && go run main.go"
echo "2. Start the frontend: cd frontend/patient-portal && npm start"
echo "3. Or use Docker: docker-compose up"
echo ""
echo "Frontend will be available at: http://localhost:4200"
echo "Backend API will be available at: http://localhost:8080"
echo ""
