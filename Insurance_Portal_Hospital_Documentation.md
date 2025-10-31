# Insurance Portal Hospital - Complete Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Features Implementation](#features-implementation)
5. [Database Design](#database-design)
6. [API Documentation](#api-documentation)
7. [Frontend Components](#frontend-components)
8. [Security Implementation](#security-implementation)
9. [Installation Guide](#installation-guide)
10. [Testing Procedures](#testing-procedures)
11. [Deployment Guide](#deployment-guide)
12. [Future Enhancements](#future-enhancements)

---

## 1. Project Overview

### 1.1 Project Description
The Insurance Portal Hospital is a comprehensive web-based system designed to facilitate insurance-related services for patients, hospital staff, and billing teams. This Phase 1 implementation focuses specifically on the patient portal with secure authentication and dashboard access.

### 1.2 Project Objectives
- **Primary Goal**: Create a secure, user-friendly patient insurance portal
- **Authentication**: Implement OTP-based two-factor authentication
- **Accessibility**: Provide QR code-based access from patient rooms
- **Scalability**: Design microservices architecture for future expansion
- **Security**: Ensure HIPAA-compliant data handling and secure authentication

### 1.3 Project Scope - Phase 1
- Patient login with Patient ID and Mobile Number
- OTP verification via SMS and Email
- Secure patient dashboard
- JWT token-based session management
- Responsive web design for mobile and desktop

---

## 2. System Architecture

### 2.1 High-Level Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Angular)     │◄──►│   (Go Services) │◄──►│   (PostgreSQL)  │
│   Port: 4200    │    │   Port: 8080    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │     Redis       │
                       │   (Cache/OTP)   │
                       │   Port: 6379    │
                       └─────────────────┘
```

### 2.2 Microservices Design
- **Auth Service**: Handles authentication, OTP generation, and JWT tokens
- **Patient Service**: Manages patient data and profiles (Future)
- **Notification Service**: Handles SMS and Email communications
- **API Gateway**: Routes requests and handles CORS (Integrated in Auth Service)

### 2.3 Communication Flow
1. **Patient Access**: QR code scan → Frontend URL
2. **Authentication**: Frontend → Auth Service → Database validation
3. **OTP Generation**: Auth Service → Notification Service → SMS/Email
4. **Token Generation**: Successful OTP → JWT Token → Session creation
5. **Dashboard Access**: JWT validation → Patient data retrieval

---

## 3. Technology Stack

### 3.1 Frontend Technologies
- **Framework**: Angular 17 (Latest LTS)
- **UI Library**: Angular Material Design
- **Styling**: SCSS with responsive design
- **HTTP Client**: Angular HttpClient with RxJS
- **Form Handling**: Reactive Forms with validation
- **Routing**: Angular Router with lazy loading

### 3.2 Backend Technologies
- **Language**: Go 1.21+
- **Web Framework**: Gin (High-performance HTTP framework)
- **Database ORM**: GORM (Go Object-Relational Mapping)
- **Authentication**: JWT tokens with HMAC signing
- **Caching**: Redis for OTP storage and session management
- **Configuration**: Environment variables with godotenv

### 3.3 Database & Infrastructure
- **Primary Database**: PostgreSQL 15
- **Cache Database**: Redis 7
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (for production frontend serving)

---

## 4. Features Implementation

### 4.1 Patient Authentication System

#### 4.1.1 Login Process
- **Input Fields**: Patient ID (minimum 6 characters), Mobile Number (10 digits)
- **Validation**: Real-time form validation with error messages
- **Security**: Input sanitization and SQL injection prevention
- **User Experience**: Loading states and progress indicators

#### 4.1.2 OTP Verification
- **Dual Method**: SMS and Email OTP options
- **OTP Generation**: 6-digit random number generation
- **Expiration**: 10-minute OTP validity
- **Resend Functionality**: 30-second cooldown period
- **Security**: OTP stored in Redis with automatic expiration

#### 4.1.3 Session Management
- **JWT Tokens**: 24-hour validity with secure signing
- **Session Storage**: Browser localStorage with automatic cleanup
- **Token Refresh**: Automatic token validation on API calls
- **Logout**: Complete session invalidation

### 4.2 User Interface Components

#### 4.2.1 Login Page
- **Design**: Modern Material Design with hospital branding
- **Responsive**: Mobile-first design with tablet and desktop optimization
- **Accessibility**: ARIA labels and keyboard navigation support
- **Visual Feedback**: Loading spinners and success/error states

#### 4.2.2 OTP Verification Dialog
- **Modal Design**: Centered overlay with backdrop
- **Method Selection**: Radio buttons for SMS/Email choice
- **Input Validation**: Real-time OTP format validation
- **Countdown Timer**: Visual countdown for resend functionality

#### 4.2.3 Patient Dashboard
- **Welcome Section**: Personalized greeting with patient information
- **Quick Actions**: Card-based navigation for future features
- **Information Display**: Patient details in organized grid layout
- **Navigation**: Header with logout functionality

---

## 5. Database Design

### 5.1 Database Schema

#### 5.1.1 Patients Table
```sql
CREATE TABLE patients (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    mobile_number VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    date_of_birth DATE,
    address TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);
```

#### 5.1.2 Auth Sessions Table
```sql
CREATE TABLE auth_sessions (
    id VARCHAR(50) PRIMARY KEY,
    patient_id VARCHAR(50) NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    otp_method VARCHAR(10) NOT NULL,
    otp_target VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT false,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id)
);
```

### 5.2 Sample Data
The system includes 5 pre-loaded test patients:
- PAT001: John Doe (9876543210)
- PAT002: Jane Smith (9876543211)
- PAT003: Robert Johnson (9876543212)
- PAT004: Emily Davis (9876543213)
- PAT005: Michael Wilson (9876543214)

---

## 6. API Documentation

### 6.1 Authentication Endpoints

#### 6.1.1 POST /api/v1/auth/login
**Purpose**: Initiate patient login and send OTP
**Request Body**:
```json
{
  "patientId": "PAT001",
  "mobileNumber": "9876543210"
}
```
**Response**:
```json
{
  "sessionId": "uuid-session-id",
  "message": "OTP sent to your mobile number"
}
```

#### 6.1.2 POST /api/v1/auth/verify-otp
**Purpose**: Verify OTP and generate JWT token
**Request Body**:
```json
{
  "sessionId": "uuid-session-id",
  "otp": "123456"
}
```
**Response**:
```json
{
  "token": "jwt-token-string",
  "patientInfo": {
    "id": "PAT001",
    "name": "John Doe",
    "mobileNumber": "9876543210",
    "email": "john.doe@example.com"
  }
}
```

#### 6.1.3 POST /api/v1/auth/send-email-otp
**Purpose**: Send OTP to email address
**Request Body**:
```json
{
  "sessionId": "uuid-session-id",
  "email": "patient@example.com"
}
```

#### 6.1.4 POST /api/v1/auth/resend-otp
**Purpose**: Resend OTP using the same method
**Request Body**:
```json
{
  "sessionId": "uuid-session-id"
}
```

#### 6.1.5 POST /api/v1/auth/logout
**Purpose**: Logout and invalidate session
**Headers**: Authorization: Bearer {jwt-token}
**Response**:
```json
{
  "message": "Logged out successfully"
}
```

### 6.2 Health Check Endpoint

#### 6.2.1 GET /health
**Purpose**: Service health verification
**Response**:
```json
{
  "status": "healthy",
  "service": "auth-service"
}
```

---

## 7. Frontend Components

### 7.1 Component Architecture
```
app/
├── components/
│   ├── patient-login/           # Login form component
│   ├── otp-verification/        # OTP dialog component
│   └── patient-dashboard/       # Dashboard component
├── services/
│   └── auth.service.ts         # Authentication service
├── app.component.ts            # Root component
├── app.config.ts              # Application configuration
└── app.routes.ts              # Routing configuration
```

### 7.2 Key Components

#### 7.2.1 PatientLoginComponent
- **Responsibility**: Handle patient login form
- **Features**: Form validation, error handling, loading states
- **Dependencies**: AuthService, Angular Material components

#### 7.2.2 OtpVerificationComponent
- **Responsibility**: OTP verification dialog
- **Features**: Method selection, countdown timer, resend functionality
- **Dependencies**: AuthService, MatDialog

#### 7.2.3 PatientDashboardComponent
- **Responsibility**: Patient dashboard display
- **Features**: Patient info display, quick actions, logout
- **Dependencies**: AuthService, Router

### 7.3 Services

#### 7.3.1 AuthService
- **Methods**: 
  - `initiateLogin()`: Start login process
  - `verifyOtp()`: Verify OTP code
  - `sendOtpToEmail()`: Send OTP to email
  - `resendOtp()`: Resend OTP
  - `logout()`: Logout user
- **State Management**: Authentication status, patient info storage
- **Token Handling**: JWT storage, validation, automatic refresh

---

## 8. Security Implementation

### 8.1 Authentication Security
- **JWT Tokens**: HMAC-SHA256 signing with secure secret
- **Token Expiration**: 24-hour validity with automatic cleanup
- **OTP Security**: 6-digit random generation with 10-minute expiration
- **Session Management**: Secure session invalidation on logout

### 8.2 Data Protection
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: GORM ORM with parameterized queries
- **XSS Protection**: Angular's built-in sanitization
- **CORS Configuration**: Restricted origins for API access

### 8.3 Communication Security
- **HTTPS Ready**: SSL/TLS configuration for production
- **Secure Headers**: Security headers in Nginx configuration
- **API Authentication**: Bearer token authentication for protected routes
- **Rate Limiting**: Ready for implementation in production

---

## 9. Installation Guide

### 9.1 Prerequisites
- **Docker**: Version 20.0+ with Docker Compose
- **Node.js**: Version 18+ for Angular development
- **Go**: Version 1.21+ for backend development
- **Git**: For version control

### 9.2 Quick Installation

#### Option 1: Automated Setup (Recommended)
```bash
# Windows
setup-dev.bat

# Linux/Mac
chmod +x setup-dev.sh
./setup-dev.sh
```

#### Option 2: Manual Setup
```bash
# 1. Start database services
docker-compose up -d postgres redis

# 2. Backend setup
cd backend/auth-service
cp .env.example .env
go mod tidy
go run main.go

# 3. Frontend setup (new terminal)
cd frontend/patient-portal
npm install
npm start
```

#### Option 3: Full Docker
```bash
docker-compose up
```

### 9.3 Verification
- **Frontend**: http://localhost:4200
- **Backend**: http://localhost:8080/health
- **Database**: Check with `docker-compose ps`

---

## 10. Testing Procedures

### 10.1 Manual Testing

#### Test Case 1: Successful Login Flow
1. Navigate to http://localhost:4200
2. Enter Patient ID: PAT001, Mobile: 9876543210
3. Click Login button
4. Check backend console for OTP
5. Enter OTP in verification dialog
6. Verify redirect to dashboard

#### Test Case 2: Email OTP Flow
1. Complete login process
2. Select "Email Address" in OTP dialog
3. Enter test email address
4. Check backend console for OTP
5. Verify OTP and complete login

#### Test Case 3: Error Handling
1. Test invalid credentials
2. Test wrong OTP
3. Test expired OTP
4. Verify appropriate error messages

### 10.2 API Testing
Use the provided curl commands in TESTING.md for API endpoint verification.

### 10.3 Browser Testing
- **Chrome**: Primary testing browser
- **Firefox**: Secondary testing
- **Safari**: Mobile testing
- **Edge**: Windows compatibility

---

## 11. Deployment Guide

### 11.1 Production Environment Setup

#### Database Configuration
```bash
# Production PostgreSQL
DATABASE_URL=postgres://prod_user:secure_password@db_host:5432/insurance_portal_prod

# Production Redis
REDIS_URL=redis://redis_host:6379
```

#### Security Configuration
```bash
# Strong JWT Secret (256-bit)
JWT_SECRET=your-production-jwt-secret-key-256-bits-minimum

# Production environment
ENVIRONMENT=production

# SMS/Email API Keys
SMS_API_KEY=your-production-sms-api-key
EMAIL_API_KEY=your-production-email-api-key
```

### 11.2 Docker Production Deployment
```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy with production configuration
docker-compose -f docker-compose.prod.yml up -d
```

### 11.3 Monitoring and Logging
- **Application Logs**: Structured logging with log levels
- **Database Monitoring**: Connection pool and query performance
- **API Monitoring**: Response times and error rates
- **Security Monitoring**: Failed login attempts and suspicious activity

---

## 12. Future Enhancements

### 12.1 Phase 2 Features
- **Insurance Coverage**: View policy details and coverage limits
- **Claims Management**: Submit and track insurance claims
- **Document Management**: Upload and download insurance documents
- **Appointment Integration**: Link with hospital appointment system

### 12.2 Phase 3 Features
- **Hospital Staff Portal**: Staff authentication and patient management
- **Billing Team Portal**: Claims processing and billing management
- **Real-time Notifications**: WebSocket-based real-time updates
- **Mobile Application**: Native iOS and Android apps

### 12.3 Technical Enhancements
- **Event-Driven Architecture**: Message queues for service communication
- **Microservices Expansion**: Separate services for different domains
- **API Gateway**: Centralized routing and authentication
- **Monitoring Dashboard**: Real-time system monitoring and alerts

### 12.4 Security Enhancements
- **Multi-Factor Authentication**: Additional security layers
- **Audit Logging**: Comprehensive audit trail
- **Data Encryption**: End-to-end encryption for sensitive data
- **Compliance**: HIPAA and other healthcare compliance standards

---

## Conclusion

The Insurance Portal Hospital Phase 1 implementation provides a solid foundation for a comprehensive healthcare insurance management system. The microservices architecture, modern technology stack, and security-first approach ensure scalability and maintainability for future enhancements.

The system successfully demonstrates:
- Secure patient authentication with OTP verification
- Modern, responsive user interface
- Robust backend API with proper error handling
- Comprehensive documentation and testing procedures
- Production-ready deployment configuration

This foundation is ready for Phase 2 development and can be extended to support the full range of hospital insurance management requirements.

---

**Document Version**: 1.0  
**Last Updated**: October 29, 2025  
**Author**: Insurance Portal Development Team  
**Status**: Phase 1 Complete
