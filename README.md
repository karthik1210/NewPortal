# Insurance Portal Hospital

A comprehensive insurance portal system for patients, hospital staff, and billing teams.

## Phase 1: Patient Portal

### Architecture
- **Frontend**: Angular 17+ with modern UI components
- **Backend**: Go microservices with event-driven architecture
- **Authentication**: OTP-based authentication (Mobile/Email)

### Project Structure
```
├── frontend/
│   └── patient-portal/          # Angular application
├── backend/
│   ├── auth-service/           # Authentication microservice
│   ├── patient-service/        # Patient management microservice
│   ├── notification-service/   # OTP and notification service
│   └── gateway/               # API Gateway
├── shared/
│   ├── events/                # Event definitions
│   └── proto/                 # Protocol buffer definitions
└── docker/                    # Docker configurations
```

### Features (Phase 1)
- QR code scanning redirect to patient portal
- Patient login with Patient ID and Mobile number
- OTP authentication (Mobile/Email)
- Secure patient dashboard

### Quick Start

#### Option 1: Automated Setup (Recommended)
**Windows:**
```bash
setup-dev.bat
```

**Linux/Mac:**
```bash
chmod +x setup-dev.sh
./setup-dev.sh
```

#### Option 2: Manual Setup
1. **Start Database Services:**
   ```bash
   docker-compose up -d postgres redis
   ```

2. **Backend Setup:**
   ```bash
   cd backend/auth-service
   cp .env.example .env
   go mod tidy
   go run main.go
   ```

3. **Frontend Setup:**
   ```bash
   cd frontend/patient-portal
   npm install
   npm start
   ```

#### Option 3: Full Docker Setup
```bash
docker-compose up
```

### Access Points
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:8080
- **API Health Check**: http://localhost:8080/health

### Test Credentials
Use these sample patient credentials for testing:
- **Patient ID**: PAT001, **Mobile**: 9876543210
- **Patient ID**: PAT002, **Mobile**: 9876543211
- **Patient ID**: PAT003, **Mobile**: 9876543212

*Note: In development mode, OTP codes are logged to the console instead of being sent via SMS/Email.*

### Technology Stack
- **Frontend**: Angular 17, Angular Material, RxJS
- **Backend**: Go 1.21+, Gin framework, GORM, Redis
- **Database**: PostgreSQL
- **Message Queue**: Redis/RabbitMQ for event-driven architecture
- **Authentication**: JWT tokens with OTP verification
