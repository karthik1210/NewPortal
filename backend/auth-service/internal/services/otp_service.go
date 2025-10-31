package services

import (
	"context"
	"encoding/json"
	"time"

	"insurance-portal/auth-service/internal/config"

	"github.com/redis/go-redis/v9"
)

type OTPService struct {
	redis  *redis.Client
	config *config.Config
}

type OTPData struct {
	Code      string    `json:"code"`
	Method    string    `json:"method"`
	Target    string    `json:"target"`
	ExpiresAt time.Time `json:"expires_at"`
}

func NewOTPService(redis *redis.Client, config *config.Config) *OTPService {
	return &OTPService{
		redis:  redis,
		config: config,
	}
}

// StoreOTP stores OTP in Redis with expiration
func (s *OTPService) StoreOTP(sessionID, code, method, target string) error {
	ctx := context.Background()
	
	otpData := OTPData{
		Code:      code,
		Method:    method,
		Target:    target,
		ExpiresAt: time.Now().Add(s.config.OTPExpiration),
	}

	data, err := json.Marshal(otpData)
	if err != nil {
		return err
	}

	return s.redis.Set(ctx, "otp:"+sessionID, data, s.config.OTPExpiration).Err()
}

// GetOTP retrieves OTP from Redis
func (s *OTPService) GetOTP(sessionID string) (*OTPData, error) {
	ctx := context.Background()
	
	data, err := s.redis.Get(ctx, "otp:"+sessionID).Result()
	if err != nil {
		return nil, err
	}

	var otpData OTPData
	err = json.Unmarshal([]byte(data), &otpData)
	if err != nil {
		return nil, err
	}

	return &otpData, nil
}

// DeleteOTP removes OTP from Redis
func (s *OTPService) DeleteOTP(sessionID string) error {
	ctx := context.Background()
	return s.redis.Del(ctx, "otp:"+sessionID).Err()
}

// VerifyOTP verifies OTP and removes it from Redis if valid
func (s *OTPService) VerifyOTP(sessionID, code string) (bool, error) {
	otpData, err := s.GetOTP(sessionID)
	if err != nil {
		return false, err
	}

	if otpData.Code != code {
		return false, nil
	}

	if time.Now().After(otpData.ExpiresAt) {
		s.DeleteOTP(sessionID) // Clean up expired OTP
		return false, nil
	}

	// OTP is valid, remove it
	s.DeleteOTP(sessionID)
	return true, nil
}
