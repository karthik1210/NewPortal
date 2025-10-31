package config

import (
	"os"
	"strconv"
	"time"
)

type Config struct {
	DatabaseURL     string
	RedisURL        string
	JWTSecret       string
	JWTExpiration   time.Duration
	OTPExpiration   time.Duration
	SMSAPIKey       string
	SMSAPISecret    string
	EmailAPIKey     string
	EmailFromName   string
	EmailFromAddr   string
	Environment     string
}

func Load() *Config {
	jwtExpiration, _ := strconv.Atoi(getEnv("JWT_EXPIRATION_HOURS", "24"))
	otpExpiration, _ := strconv.Atoi(getEnv("OTP_EXPIRATION_MINUTES", "10"))

	return &Config{
		DatabaseURL:     getEnv("DATABASE_URL", "postgres://user:password@localhost:5432/insurance_portal?sslmode=disable"),
		RedisURL:        getEnv("REDIS_URL", "redis://localhost:6379"),
		JWTSecret:       getEnv("JWT_SECRET", "your-super-secret-jwt-key-change-in-production"),
		JWTExpiration:   time.Duration(jwtExpiration) * time.Hour,
		OTPExpiration:   time.Duration(otpExpiration) * time.Minute,
		SMSAPIKey:       getEnv("SMS_API_KEY", ""),
		SMSAPISecret:    getEnv("SMS_API_SECRET", ""),
		EmailAPIKey:     getEnv("EMAIL_API_KEY", ""),
		EmailFromName:   getEnv("EMAIL_FROM_NAME", "Insurance Portal"),
		EmailFromAddr:   getEnv("EMAIL_FROM_ADDRESS", "noreply@insuranceportal.com"),
		Environment:     getEnv("ENVIRONMENT", "development"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
