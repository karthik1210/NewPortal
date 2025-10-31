# Testing Guide - Insurance Portal Hospital

This guide will help you test the Patient Insurance Portal step by step.

## Prerequisites

1. **Docker** - Make sure Docker is installed and running
2. **Node.js** - Version 18+ for Angular development
3. **Go** - Version 1.21+ for backend development

## Setup for Testing

### Quick Setup (Recommended)
Run the automated setup script:

**Windows:**
```bash
setup-dev.bat
```

**Linux/Mac:**
```bash
chmod +x setup-dev.sh
./setup-dev.sh
```

### Manual Setup
If you prefer manual setup:

1. **Start Database Services:**
   ```bash
   docker-compose up -d postgres redis
   ```

2. **Start Backend Service:**
   ```bash
   cd backend/auth-service
   cp .env.example .env
   go run main.go
   ```

3. **Start Frontend Service:**
   ```bash
   cd frontend/patient-portal
   npm start
   ```

## Testing Scenarios

### Scenario 1: Patient Login Flow

1. **Access the Portal:**
   - Open browser and go to: http://localhost:4200
   - You should see the patient login page

2. **Test Login with Valid Credentials:**
   - **Patient ID:** PAT001
   - **Mobile Number:** 9876543210
   - Click "Login" button
   - Check backend console for OTP code (in development mode)

3. **OTP Verification:**
   - OTP dialog should appear
   - Default method is "Mobile Number"
   - Enter the OTP from backend console
   - Click "Verify & Login"
   - Should redirect to patient dashboard

4. **Test Email OTP:**
   - Repeat login process
   - In OTP dialog, select "Email Address"
   - Enter any valid email (e.g., test@example.com)
   - Click "Send OTP to Email"
   - Check backend console for OTP
   - Enter OTP and verify

### Scenario 2: Error Handling

1. **Invalid Credentials:**
   - Try Patient ID: INVALID, Mobile: 1234567890
   - Should show error message

2. **Invalid OTP:**
   - Login with valid credentials
   - Enter wrong OTP (e.g., 000000)
   - Should show error message

3. **Expired OTP:**
   - Login and wait for OTP to expire (10 minutes)
   - Try to verify expired OTP
   - Should show error message

### Scenario 3: Dashboard Features

1. **After Successful Login:**
   - Should see welcome message with patient name
   - Patient information should be displayed
   - Quick action cards should be visible
   - Logout button should be available

2. **Test Logout:**
   - Click logout button
   - Should redirect to login page
   - Should show logout success message

## API Testing

### Health Check
```bash
curl http://localhost:8080/health
```
Expected response:
```json
{
  "status": "healthy",
  "service": "auth-service"
}
```

### Login API
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PAT001",
    "mobileNumber": "9876543210"
  }'
```

### OTP Verification API
```bash
curl -X POST http://localhost:8080/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "SESSION_ID_FROM_LOGIN",
    "otp": "OTP_FROM_CONSOLE"
  }'
```

## Test Data

The system comes with pre-loaded test patients:

| Patient ID | Name | Mobile | Email |
|------------|------|--------|-------|
| PAT001 | John Doe | 9876543210 | john.doe@example.com |
| PAT002 | Jane Smith | 9876543211 | jane.smith@example.com |
| PAT003 | Robert Johnson | 9876543212 | robert.johnson@example.com |
| PAT004 | Emily Davis | 9876543213 | emily.davis@example.com |
| PAT005 | Michael Wilson | 9876543214 | michael.wilson@example.com |

## Troubleshooting

### Common Issues

1. **Frontend won't start:**
   - Make sure npm install completed successfully
   - Check if port 4200 is available
   - Try: `npm install` then `npm start`

2. **Backend won't start:**
   - Check if PostgreSQL and Redis are running
   - Verify .env file exists and has correct database URL
   - Try: `go mod tidy` then `go run main.go`

3. **Database connection issues:**
   - Ensure Docker services are running: `docker-compose ps`
   - Check database logs: `docker-compose logs postgres`

4. **OTP not working:**
   - In development mode, OTP is logged to backend console
   - Check backend terminal for OTP codes
   - OTP expires in 10 minutes

### Logs and Debugging

1. **Backend Logs:**
   - Check terminal where `go run main.go` is running
   - OTP codes are logged here in development mode

2. **Frontend Logs:**
   - Open browser developer tools (F12)
   - Check Console tab for any errors

3. **Database Logs:**
   ```bash
   docker-compose logs postgres
   ```

4. **Redis Logs:**
   ```bash
   docker-compose logs redis
   ```

## Expected Behavior

### Successful Flow:
1. User enters valid Patient ID and Mobile Number
2. OTP is generated and logged to console
3. User receives OTP dialog with mobile/email options
4. User enters correct OTP
5. User is authenticated and redirected to dashboard
6. Dashboard shows patient information and quick actions

### Security Features:
- JWT tokens expire in 24 hours
- OTP expires in 10 minutes
- Sessions are invalidated on logout
- CORS is configured for frontend access
- Input validation on all forms

## Next Steps

After successful testing of Phase 1, the following features can be added:
- Insurance coverage details
- Claims management
- Document downloads
- Support chat
- Hospital staff portal
- Billing team portal
