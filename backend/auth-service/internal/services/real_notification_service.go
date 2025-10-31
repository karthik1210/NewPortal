package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"strings"

	"insurance-portal/auth-service/internal/config"
)

type RealNotificationService struct {
	config *config.Config
}

func NewRealNotificationService(config *config.Config) *RealNotificationService {
	return &RealNotificationService{
		config: config,
	}
}

// SMS Integration Options

// Option 1: Twilio SMS (International)
func (s *RealNotificationService) SendSMSViaTwilio(phoneNumber, otp string) error {
	accountSid := s.config.SMSAPIKey
	authToken := s.config.SMSAPISecret
	twilioNumber := "+1234567890" // Your Twilio phone number
	
	message := fmt.Sprintf("Your Insurance Portal OTP is: %s. Valid for 10 minutes. Do not share this code.", otp)
	
	// Twilio API URL
	apiURL := fmt.Sprintf("https://api.twilio.com/2010-04-01/Accounts/%s/Messages.json", accountSid)
	
	// Prepare form data
	data := url.Values{}
	data.Set("To", phoneNumber)
	data.Set("From", twilioNumber)
	data.Set("Body", message)
	
	// Create HTTP request
	req, err := http.NewRequest("POST", apiURL, strings.NewReader(data.Encode()))
	if err != nil {
		return err
	}
	
	req.SetBasicAuth(accountSid, authToken)
	req.Header.Add("Content-Type", "application/x-www-form-urlencoded")
	
	// Send request
	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	
	if resp.StatusCode != 201 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("twilio API error: %s", string(body))
	}
	
	log.Printf("SMS sent successfully via Twilio to %s", phoneNumber)
	return nil
}

// Option 2: TextLocal SMS (India)
func (s *RealNotificationService) SendSMSViaTextLocal(phoneNumber, otp string) error {
	apiKey := s.config.SMSAPIKey
	sender := "INSURE" // Your sender ID
	
	message := fmt.Sprintf("Your Insurance Portal OTP is: %s. Valid for 10 minutes. Do not share this code.", otp)
	
	// TextLocal API URL
	apiURL := "https://api.textlocal.in/send/"
	
	// Prepare form data
	data := url.Values{}
	data.Set("apikey", apiKey)
	data.Set("numbers", phoneNumber)
	data.Set("sender", sender)
	data.Set("message", message)
	
	// Send request
	resp, err := http.PostForm(apiURL, data)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return err
	}
	
	var result map[string]interface{}
	if err := json.Unmarshal(body, &result); err != nil {
		return err
	}
	
	if status, ok := result["status"].(string); ok && status != "success" {
		return fmt.Errorf("textLocal API error: %s", string(body))
	}
	
	log.Printf("SMS sent successfully via TextLocal to %s", phoneNumber)
	return nil
}

// Option 3: AWS SNS SMS
func (s *RealNotificationService) SendSMSViaAWS(phoneNumber, otp string) error {
	// AWS SNS implementation would go here
	// This requires AWS SDK for Go
	message := fmt.Sprintf("Your Insurance Portal OTP is: %s. Valid for 10 minutes.", otp)
	
	// Mock implementation for now
	log.Printf("AWS SNS: Would send '%s' to %s", message, phoneNumber)
	return nil
}

// Email Integration Options

// Option 1: SendGrid Email
func (s *RealNotificationService) SendEmailViaSendGrid(email, subject, otp string) error {
	apiKey := s.config.EmailAPIKey
	
	emailData := map[string]interface{}{
		"personalizations": []map[string]interface{}{
			{
				"to": []map[string]string{
					{"email": email},
				},
				"subject": subject,
			},
		},
		"from": map[string]string{
			"email": s.config.EmailFromAddr,
			"name":  s.config.EmailFromName,
		},
		"content": []map[string]string{
			{
				"type":  "text/html",
				"value": s.generateOTPEmailHTML(otp),
			},
		},
	}
	
	jsonData, err := json.Marshal(emailData)
	if err != nil {
		return err
	}
	
	req, err := http.NewRequest("POST", "https://api.sendgrid.com/v3/mail/send", bytes.NewBuffer(jsonData))
	if err != nil {
		return err
	}
	
	req.Header.Set("Authorization", "Bearer "+apiKey)
	req.Header.Set("Content-Type", "application/json")
	
	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	
	if resp.StatusCode != 202 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("sendGrid API error: %s", string(body))
	}
	
	log.Printf("Email sent successfully via SendGrid to %s", email)
	return nil
}

// Option 2: SMTP Email (Generic)
func (s *RealNotificationService) SendEmailViaSMTP(email, subject, otp string) error {
	// SMTP implementation using net/smtp
	// This would work with Gmail, Outlook, etc.
	
	// Mock implementation for now
	log.Printf("SMTP: Would send OTP %s to %s", otp, email)
	return nil
}

// Helper function to generate HTML email template
func (s *RealNotificationService) generateOTPEmailHTML(otp string) string {
	return fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Insurance Portal - OTP Verification</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { color: #667eea; font-size: 24px; font-weight: bold; }
        .otp-box { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; }
        .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🏥 Insurance Portal</div>
            <h2>OTP Verification</h2>
        </div>
        
        <p>Hello,</p>
        <p>Your One-Time Password (OTP) for Insurance Portal login is:</p>
        
        <div class="otp-box">
            <div class="otp-code">%s</div>
        </div>
        
        <p><strong>Important:</strong></p>
        <ul>
            <li>This OTP is valid for <strong>10 minutes</strong> only</li>
            <li>Do not share this code with anyone</li>
            <li>If you didn't request this, please ignore this email</li>
        </ul>
        
        <div class="footer">
            <p>This is an automated message from Insurance Portal Hospital System</p>
            <p>© 2025 Insurance Portal. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`, otp)
}

// Main method that chooses the appropriate service
func (s *RealNotificationService) SendRealTimeSMS(phoneNumber, otp string) error {
	switch s.config.Environment {
	case "production":
		// Use real SMS service in production
		if s.config.SMSAPIKey != "" {
			// Choose your preferred SMS service
			return s.SendSMSViaTextLocal(phoneNumber, otp) // For India
			// return s.SendSMSViaTwilio(phoneNumber, otp)    // For International
		}
		return fmt.Errorf("SMS API key not configured")
	default:
		// Development mode - log to console
		log.Printf("📱 SMS Mock: Sending OTP %s to %s", otp, phoneNumber)
		return nil
	}
}

func (s *RealNotificationService) SendRealTimeEmail(email, subject, otp string) error {
	switch s.config.Environment {
	case "production":
		// Use real email service in production
		if s.config.EmailAPIKey != "" {
			return s.SendEmailViaSendGrid(email, subject, otp)
		}
		return fmt.Errorf("Email API key not configured")
	default:
		// Development mode - log to console
		log.Printf("📧 Email Mock: Sending OTP %s to %s", otp, email)
		return nil
	}
}
