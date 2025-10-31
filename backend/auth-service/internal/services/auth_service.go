package services

import (
	"crypto/rand"
	"errors"
	"fmt"
	"math/big"
	"time"

	"insurance-portal/auth-service/internal/config"
	"insurance-portal/auth-service/internal/models"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

type AuthService struct {
	db     *gorm.DB
	redis  *redis.Client
	config *config.Config
}

func NewAuthService(db *gorm.DB, redis *redis.Client, config *config.Config) *AuthService {
	return &AuthService{
		db:     db,
		redis:  redis,
		config: config,
	}
}

// ValidatePatient validates patient credentials
func (s *AuthService) ValidatePatient(patientID, mobileNumber string) (*models.Patient, error) {
	var patient models.Patient
	err := s.db.Where("id = ? AND mobile_number = ? AND is_active = ?", patientID, mobileNumber, true).First(&patient).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("invalid credentials")
		}
		return nil, err
	}
	return &patient, nil
}

// CreateAuthSession creates a new authentication session
func (s *AuthService) CreateAuthSession(patientID, target, method string) (*models.AuthSession, error) {
	// Generate OTP
	otp, err := s.generateOTP()
	if err != nil {
		return nil, err
	}

	// Create session
	session := &models.AuthSession{
		ID:           uuid.New().String(),
		PatientID:    patientID,
		SessionToken: uuid.New().String(),
		OTPCode:      otp,
		OTPMethod:    method,
		OTPTarget:    target,
		IsVerified:   false,
		ExpiresAt:    time.Now().Add(s.config.OTPExpiration),
	}

	err = s.db.Create(session).Error
	if err != nil {
		return nil, err
	}

	return session, nil
}

// VerifyOTP verifies the OTP and marks session as verified
func (s *AuthService) VerifyOTP(sessionID, otp string) (*models.AuthSession, error) {
	var session models.AuthSession
	err := s.db.Where("id = ? AND otp_code = ? AND is_verified = ? AND expires_at > ?", 
		sessionID, otp, false, time.Now()).First(&session).Error
	
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("invalid or expired OTP")
		}
		return nil, err
	}

	// Mark as verified
	session.IsVerified = true
	err = s.db.Save(&session).Error
	if err != nil {
		return nil, err
	}

	return &session, nil
}

// UpdateSessionMethod updates the OTP method for a session
func (s *AuthService) UpdateSessionMethod(sessionID, method, target string) (*models.AuthSession, error) {
	var session models.AuthSession
	err := s.db.Where("id = ? AND is_verified = ? AND expires_at > ?", 
		sessionID, false, time.Now()).First(&session).Error
	
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("invalid or expired session")
		}
		return nil, err
	}

	// Generate new OTP
	otp, err := s.generateOTP()
	if err != nil {
		return nil, err
	}

	// Update session
	session.OTPMethod = method
	session.OTPTarget = target
	session.OTPCode = otp
	session.ExpiresAt = time.Now().Add(s.config.OTPExpiration)

	err = s.db.Save(&session).Error
	if err != nil {
		return nil, err
	}

	return &session, nil
}

// RegenerateOTP generates a new OTP for existing session
func (s *AuthService) RegenerateOTP(sessionID string) (*models.AuthSession, error) {
	var session models.AuthSession
	err := s.db.Where("id = ? AND is_verified = ? AND expires_at > ?", 
		sessionID, false, time.Now()).First(&session).Error
	
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("invalid or expired session")
		}
		return nil, err
	}

	// Generate new OTP
	otp, err := s.generateOTP()
	if err != nil {
		return nil, err
	}

	// Update session
	session.OTPCode = otp
	session.ExpiresAt = time.Now().Add(s.config.OTPExpiration)

	err = s.db.Save(&session).Error
	if err != nil {
		return nil, err
	}

	return &session, nil
}

// GenerateJWTToken generates a JWT token for authenticated user
func (s *AuthService) GenerateJWTToken(patientID string) (string, error) {
	claims := jwt.MapClaims{
		"patient_id": patientID,
		"exp":        time.Now().Add(s.config.JWTExpiration).Unix(),
		"iat":        time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.config.JWTSecret))
}

// GetPatientByID retrieves patient by ID
func (s *AuthService) GetPatientByID(patientID string) (*models.Patient, error) {
	var patient models.Patient
	err := s.db.Where("id = ? AND is_active = ?", patientID, true).First(&patient).Error
	if err != nil {
		return nil, err
	}
	return &patient, nil
}

// InvalidatePatientSessions invalidates all sessions for a patient
func (s *AuthService) InvalidatePatientSessions(patientID string) error {
	return s.db.Where("patient_id = ?", patientID).Delete(&models.AuthSession{}).Error
}

// generateOTP generates a 6-digit OTP
func (s *AuthService) generateOTP() (string, error) {
	max := big.NewInt(999999)
	min := big.NewInt(100000)
	
	n, err := rand.Int(rand.Reader, max.Sub(max, min).Add(max, big.NewInt(1)))
	if err != nil {
		return "", err
	}
	
	return fmt.Sprintf("%06d", n.Add(n, min).Int64()), nil
}
