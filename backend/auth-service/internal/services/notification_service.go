package services

import (
	"fmt"
	"log"

	"insurance-portal/auth-service/internal/config"
)

type NotificationService struct {
	config *config.Config
}

func NewNotificationService(config *config.Config) *NotificationService {
	return &NotificationService{
		config: config,
	}
}

// SendSMS sends SMS notification (mock implementation for development)
func (s *NotificationService) SendSMS(phoneNumber, otp string) error {
	// In production, integrate with SMS service like Twilio, AWS SNS, etc.
	if s.config.Environment == "development" {
		log.Printf("SMS Mock: Sending OTP %s to %s", otp, phoneNumber)
		return nil
	}

	// Production SMS implementation would go here
	// Example with Twilio:
	/*
	accountSid := s.config.SMSAPIKey
	authToken := s.config.SMSAPISecret
	
	client := twilio.NewRestClientWithParams(twilio.ClientParams{
		Username: accountSid,
		Password: authToken,
	})

	params := &api.CreateMessageParams{}
	params.SetTo(phoneNumber)
	params.SetFrom("+1234567890") // Your Twilio number
	params.SetBody(fmt.Sprintf("Your OTP for Insurance Portal login is: %s. Valid for 10 minutes.", otp))

	_, err := client.Api.CreateMessage(params)
	return err
	*/

	log.Printf("SMS: Sending OTP %s to %s", otp, phoneNumber)
	return nil
}

// SendEmail sends email notification (mock implementation for development)
func (s *NotificationService) SendEmail(email, subject, otp string) error {
	// In production, integrate with email service like SendGrid, AWS SES, etc.
	if s.config.Environment == "development" {
		log.Printf("Email Mock: Sending OTP %s to %s with subject: %s", otp, email, subject)
		return nil
	}

	// Production email implementation would go here
	// Example with SendGrid:
	/*
	from := mail.NewEmail(s.config.EmailFromName, s.config.EmailFromAddr)
	to := mail.NewEmail("", email)
	
	plainTextContent := fmt.Sprintf("Your OTP for Insurance Portal login is: %s. Valid for 10 minutes.", otp)
	htmlContent := fmt.Sprintf(`
		<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
			<h2>Insurance Portal - OTP Verification</h2>
			<p>Your OTP for login is:</p>
			<div style="background: #f0f0f0; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0;">
				%s
			</div>
			<p>This OTP is valid for 10 minutes.</p>
			<p>If you didn't request this, please ignore this email.</p>
		</div>
	`, otp)

	message := mail.NewSingleEmail(from, subject, to, plainTextContent, htmlContent)
	client := sendgrid.NewSendClient(s.config.EmailAPIKey)
	
	_, err := client.Send(message)
	return err
	*/

	log.Printf("Email: Sending OTP %s to %s with subject: %s", otp, email, subject)
	return nil
}

// SendWelcomeEmail sends welcome email to new patients
func (s *NotificationService) SendWelcomeEmail(email, patientName string) error {
	subject := "Welcome to Insurance Portal"
	content := fmt.Sprintf("Welcome %s! Your account has been created successfully.", patientName)
	
	if s.config.Environment == "development" {
		log.Printf("Welcome Email Mock: Sending to %s - %s", email, content)
		return nil
	}

	// Production implementation would go here
	log.Printf("Welcome Email: Sending to %s - %s", email, content)
	return nil
}
