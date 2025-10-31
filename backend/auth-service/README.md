# Authentication Service

This is the authentication microservice for the Insurance Portal Hospital system. It handles patient login, OTP verification, and JWT token management.

## Features

- Patient authentication with Patient ID and Mobile Number
- OTP-based verification (SMS/Email)
- JWT token generation and validation
- Session management with Redis
- PostgreSQL database integration
- CORS support for frontend integration

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Initiate login with Patient ID and Mobile Number
- `POST /api/v1/auth/verify-otp` - Verify OTP and get JWT token
- `POST /api/v1/auth/resend-otp` - Resend OTP
- `POST /api/v1/auth/send-email-otp` - Send OTP to email address
- `POST /api/v1/auth/logout` - Logout and invalidate session

### Health Check
- `GET /health` - Service health check

## Setup

### Prerequisites
- Go 1.21+
- PostgreSQL
- Redis

### Installation

1. Clone the repository and navigate to the auth-service directory
2. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
3. Update the `.env` file with your database and Redis configurations
4. Install dependencies:
   ```bash
   go mod tidy
   ```
5. Run the service:
   ```bash
   go run main.go
   ```

### Database Setup

The service will automatically create the required tables on startup. Make sure your PostgreSQL database is running and accessible.

### Sample Patient Data

For testing, you can insert sample patient data:

```sql
INSERT INTO patients (id, name, mobile_number, email, is_active, created_at, updated_at) 
VALUES 
('PAT001', 'John Doe', '9876543210', 'john.doe@example.com', true, NOW(), NOW()),
('PAT002', 'Jane Smith', '9876543211', 'jane.smith@example.com', true, NOW(), NOW());
```

## Development

### Project Structure
```
internal/
├── config/         # Configuration management
├── database/       # Database connection and setup
├── handlers/       # HTTP request handlers
├── middleware/     # HTTP middleware (auth, CORS)
├── models/         # Data models and DTOs
└── services/       # Business logic services
```

### Testing

Run tests with:
```bash
go test ./...
```

### Docker

Build and run with Docker:
```bash
docker build -t auth-service .
docker run -p 8080:8080 auth-service
```

## Configuration

All configuration is managed through environment variables. See `.env.example` for available options.

## Security Notes

- Change the JWT secret in production
- Use HTTPS in production
- Configure proper CORS origins for production
- Implement rate limiting for OTP endpoints
- Use secure SMS/Email providers in production
