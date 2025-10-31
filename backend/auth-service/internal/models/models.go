package models

import (
	"time"

	"gorm.io/gorm"
)

// Patient represents a patient in the system
type Patient struct {
	ID           string    `json:"id" gorm:"primaryKey"`
	Name         string    `json:"name" gorm:"not null"`
	MobileNumber string    `json:"mobile_number" gorm:"not null;uniqueIndex"`
	Email        string    `json:"email" gorm:"uniqueIndex"`
	DateOfBirth  time.Time `json:"date_of_birth"`
	Address      string    `json:"address"`
	IsActive     bool      `json:"is_active" gorm:"default:true"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`
}

// AuthSession represents an authentication session
type AuthSession struct {
	ID           string    `json:"id" gorm:"primaryKey"`
	PatientID    string    `json:"patient_id" gorm:"not null"`
	SessionToken string    `json:"session_token" gorm:"not null;uniqueIndex"`
	OTPCode      string    `json:"-" gorm:"not null"`
	OTPMethod    string    `json:"otp_method" gorm:"not null"` // "mobile" or "email"
	OTPTarget    string    `json:"otp_target" gorm:"not null"` // mobile number or email
	IsVerified   bool      `json:"is_verified" gorm:"default:false"`
	ExpiresAt    time.Time `json:"expires_at" gorm:"not null"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
	
	// Relationship
	Patient      Patient   `json:"patient" gorm:"foreignKey:PatientID"`
}

// LoginRequest represents the login request payload
type LoginRequest struct {
	PatientID    string `json:"patientId" binding:"required"`
	MobileNumber string `json:"mobileNumber" binding:"required"`
}

// LoginResponse represents the login response
type LoginResponse struct {
	SessionID string `json:"sessionId"`
	Message   string `json:"message"`
}

// OTPVerificationRequest represents OTP verification request
type OTPVerificationRequest struct {
	SessionID string `json:"sessionId" binding:"required"`
	OTP       string `json:"otp" binding:"required"`
}

// OTPVerificationResponse represents OTP verification response
type OTPVerificationResponse struct {
	Token       string      `json:"token"`
	PatientInfo PatientInfo `json:"patientInfo"`
}

// PatientInfo represents patient information in response
type PatientInfo struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	MobileNumber string `json:"mobileNumber"`
	Email        string `json:"email,omitempty"`
}

// EmailOTPRequest represents email OTP request
type EmailOTPRequest struct {
	SessionID string `json:"sessionId" binding:"required"`
	Email     string `json:"email" binding:"required,email"`
}

// ResendOTPRequest represents resend OTP request
type ResendOTPRequest struct {
	SessionID string `json:"sessionId" binding:"required"`
}

// ErrorResponse represents error response
type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
	Code    int    `json:"code"`
}
