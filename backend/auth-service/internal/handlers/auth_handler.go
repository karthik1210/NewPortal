package handlers

import (
	"net/http"

	"insurance-portal/auth-service/internal/models"
	"insurance-portal/auth-service/internal/services"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	authService         *services.AuthService
	otpService          *services.OTPService
	notificationService *services.NotificationService
}

func NewAuthHandler(authService *services.AuthService, otpService *services.OTPService, notificationService *services.NotificationService) *AuthHandler {
	return &AuthHandler{
		authService:         authService,
		otpService:          otpService,
		notificationService: notificationService,
	}
}

// InitiateLogin handles the initial login request
func (h *AuthHandler) InitiateLogin(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request payload",
			Code:    http.StatusBadRequest,
		})
		return
	}

	// Validate patient credentials
	patient, err := h.authService.ValidatePatient(req.PatientID, req.MobileNumber)
	if err != nil {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{
			Error:   "invalid_credentials",
			Message: "Invalid patient ID or mobile number",
			Code:    http.StatusUnauthorized,
		})
		return
	}

	// Create auth session and generate OTP
	session, err := h.authService.CreateAuthSession(patient.ID, req.MobileNumber, "mobile")
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "session_creation_failed",
			Message: "Failed to create authentication session",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	// Send OTP via SMS
	err = h.notificationService.SendSMS(req.MobileNumber, session.OTPCode)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "otp_send_failed",
			Message: "Failed to send OTP",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, models.LoginResponse{
		SessionID: session.ID,
		Message:   "OTP sent to your mobile number",
	})
}

// VerifyOTP handles OTP verification
func (h *AuthHandler) VerifyOTP(c *gin.Context) {
	var req models.OTPVerificationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request payload",
			Code:    http.StatusBadRequest,
		})
		return
	}

	// Verify OTP
	session, err := h.authService.VerifyOTP(req.SessionID, req.OTP)
	if err != nil {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{
			Error:   "invalid_otp",
			Message: "Invalid or expired OTP",
			Code:    http.StatusUnauthorized,
		})
		return
	}

	// Generate JWT token
	token, err := h.authService.GenerateJWTToken(session.PatientID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "token_generation_failed",
			Message: "Failed to generate authentication token",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	// Get patient info
	patient, err := h.authService.GetPatientByID(session.PatientID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "patient_fetch_failed",
			Message: "Failed to fetch patient information",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, models.OTPVerificationResponse{
		Token: token,
		PatientInfo: models.PatientInfo{
			ID:           patient.ID,
			Name:         patient.Name,
			MobileNumber: patient.MobileNumber,
			Email:        patient.Email,
		},
	})
}

// SendEmailOTP handles sending OTP to email
func (h *AuthHandler) SendEmailOTP(c *gin.Context) {
	var req models.EmailOTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request payload",
			Code:    http.StatusBadRequest,
		})
		return
	}

	// Update session with email method
	session, err := h.authService.UpdateSessionMethod(req.SessionID, "email", req.Email)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "session_update_failed",
			Message: "Failed to update session method",
			Code:    http.StatusBadRequest,
		})
		return
	}

	// Send OTP via email
	err = h.notificationService.SendEmail(req.Email, "OTP Verification", session.OTPCode)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "email_send_failed",
			Message: "Failed to send OTP to email",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "OTP sent to your email address",
	})
}

// ResendOTP handles OTP resend requests
func (h *AuthHandler) ResendOTP(c *gin.Context) {
	var req models.ResendOTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request payload",
			Code:    http.StatusBadRequest,
		})
		return
	}

	// Regenerate OTP for session
	session, err := h.authService.RegenerateOTP(req.SessionID)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "otp_regeneration_failed",
			Message: "Failed to regenerate OTP",
			Code:    http.StatusBadRequest,
		})
		return
	}

	// Send OTP based on method
	if session.OTPMethod == "email" {
		err = h.notificationService.SendEmail(session.OTPTarget, "OTP Verification", session.OTPCode)
	} else {
		err = h.notificationService.SendSMS(session.OTPTarget, session.OTPCode)
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "otp_send_failed",
			Message: "Failed to send OTP",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "OTP sent successfully",
	})
}

// Logout handles user logout
func (h *AuthHandler) Logout(c *gin.Context) {
	// Get patient ID from context (set by auth middleware)
	patientID, exists := c.Get("patientID")
	if !exists {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{
			Error:   "unauthorized",
			Message: "Invalid authentication token",
			Code:    http.StatusUnauthorized,
		})
		return
	}

	// Invalidate all sessions for the patient
	err := h.authService.InvalidatePatientSessions(patientID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "logout_failed",
			Message: "Failed to logout",
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Logged out successfully",
	})
}
