# Real-Time OTP Setup Guide

This guide shows you how to implement real-time OTP delivery via SMS and Email for production use.

## 🚀 Quick Setup Options

### Option 1: SMS Services (Choose One)

#### A. Twilio (International - Recommended)
1. **Sign up**: https://www.twilio.com/
2. **Get credentials**:
   - Account SID
   - Auth Token
   - Phone Number
3. **Cost**: ~$0.0075 per SMS
4. **Coverage**: Worldwide

#### B. TextLocal (India - Cost Effective)
1. **Sign up**: https://www.textlocal.in/
2. **Get API Key**
3. **Cost**: ₹0.25 per SMS
4. **Coverage**: India only

#### C. AWS SNS (Enterprise)
1. **AWS Account**: https://aws.amazon.com/
2. **Setup SNS service**
3. **Cost**: $0.00645 per SMS
4. **Coverage**: Worldwide

### Option 2: Email Services (Choose One)

#### A. SendGrid (Recommended)
1. **Sign up**: https://sendgrid.com/
2. **Get API Key**
3. **Cost**: Free tier (100 emails/day)
4. **Reliability**: High

#### B. Gmail SMTP (Simple)
1. **Use Gmail account**
2. **Enable App Password**
3. **Cost**: Free
4. **Limitation**: 500 emails/day

## 🔧 Configuration Steps

### Step 1: Update Environment Variables

Edit your `.env` file:

```bash
# For Production
ENVIRONMENT=production

# SMS Configuration (Choose one)
# Option A: Twilio
SMS_SERVICE=twilio
SMS_API_KEY=your_twilio_account_sid
SMS_API_SECRET=your_twilio_auth_token
SMS_PHONE_NUMBER=+1234567890

# Option B: TextLocal (India)
SMS_SERVICE=textlocal
SMS_API_KEY=your_textlocal_api_key
SMS_SENDER_ID=INSURE

# Email Configuration
# Option A: SendGrid
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=your_sendgrid_api_key
EMAIL_FROM_ADDRESS=noreply@yourcompany.com
EMAIL_FROM_NAME=Insurance Portal

# Option B: Gmail SMTP
EMAIL_SERVICE=smtp
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Step 2: Install Required Dependencies

```bash
cd backend/auth-service
go get github.com/twilio/twilio-go
go get github.com/sendgrid/sendgrid-go
go get github.com/aws/aws-sdk-go-v2
```

### Step 3: Update Your Service

Replace the mock notification service with the real one in `main.go`:

```go
// Replace this line:
notificationService := services.NewNotificationService(cfg)

// With this:
notificationService := services.NewRealNotificationService(cfg)
```

## 📱 SMS Service Setup Details

### Twilio Setup (International)

1. **Create Account**: https://www.twilio.com/try-twilio
2. **Verify Phone Number**: Add your phone for testing
3. **Get Phone Number**: Purchase a Twilio phone number
4. **Get Credentials**:
   ```
   Account SID: ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   Auth Token: your_auth_token_here
   Phone Number: +1234567890
   ```

### TextLocal Setup (India)

1. **Create Account**: https://www.textlocal.in/signup/
2. **Verify Account**: Complete KYC process
3. **Get API Key**: From dashboard
4. **Register Sender ID**: Apply for custom sender ID (e.g., "INSURE")

### AWS SNS Setup (Enterprise)

1. **AWS Console**: https://console.aws.amazon.com/
2. **Create IAM User**: With SNS permissions
3. **Get Access Keys**: Access Key ID and Secret
4. **Configure Region**: Choose appropriate region

## 📧 Email Service Setup Details

### SendGrid Setup

1. **Create Account**: https://signup.sendgrid.com/
2. **Verify Domain**: Add your domain for better delivery
3. **Create API Key**: 
   - Go to Settings > API Keys
   - Create new key with "Mail Send" permissions
4. **Test Integration**: Send test email

### Gmail SMTP Setup

1. **Enable 2FA**: On your Gmail account
2. **Generate App Password**:
   - Google Account > Security > App passwords
   - Generate password for "Mail"
3. **Use Credentials**:
   ```
   Host: smtp.gmail.com
   Port: 587
   Username: your-email@gmail.com
   Password: generated-app-password
   ```

## 🧪 Testing Real-Time OTP

### Test SMS:
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PAT001",
    "mobileNumber": "+919876543210"
  }'
```

### Test Email:
```bash
curl -X POST http://localhost:8080/api/v1/auth/send-email-otp \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session-id-from-login",
    "email": "your-email@example.com"
  }'
```

## 💰 Cost Comparison

| Service | SMS Cost | Email Cost | Setup Difficulty |
|---------|----------|------------|------------------|
| Twilio | $0.0075/SMS | - | Easy |
| TextLocal | ₹0.25/SMS | - | Easy |
| AWS SNS | $0.00645/SMS | - | Medium |
| SendGrid | - | Free (100/day) | Easy |
| Gmail SMTP | - | Free (500/day) | Easy |

## 🔒 Security Best Practices

### SMS Security:
- ✅ Use HTTPS for all API calls
- ✅ Validate phone numbers before sending
- ✅ Implement rate limiting (max 3 OTP/hour per number)
- ✅ Log all SMS attempts for monitoring
- ✅ Use secure API key storage

### Email Security:
- ✅ Use SPF, DKIM, DMARC records
- ✅ Validate email addresses
- ✅ Implement rate limiting
- ✅ Use HTML templates with proper encoding
- ✅ Monitor bounce rates

## 🚨 Production Checklist

Before going live:

- [ ] **API Keys**: All production keys configured
- [ ] **Rate Limiting**: Implemented to prevent abuse
- [ ] **Monitoring**: Set up alerts for failed deliveries
- [ ] **Backup Service**: Secondary SMS/Email provider
- [ ] **Testing**: Test with real phone numbers and emails
- [ ] **Compliance**: Check local SMS/Email regulations
- [ ] **Logging**: Comprehensive logging for debugging
- [ ] **Error Handling**: Graceful failure handling

## 🔄 Switching from Mock to Real

To enable real-time OTP:

1. **Update Environment**:
   ```bash
   ENVIRONMENT=production
   ```

2. **Add API Keys**:
   ```bash
   SMS_API_KEY=your_real_api_key
   EMAIL_API_KEY=your_real_email_key
   ```

3. **Restart Backend**:
   ```bash
   go run main.go
   ```

4. **Test**: Try logging in with real phone number/email

## 📞 Support & Troubleshooting

### Common Issues:

1. **SMS Not Delivered**:
   - Check phone number format (+91xxxxxxxxxx)
   - Verify API credentials
   - Check service provider status

2. **Email in Spam**:
   - Set up SPF/DKIM records
   - Use verified sender domain
   - Avoid spam trigger words

3. **API Errors**:
   - Check API key permissions
   - Verify account balance
   - Review rate limits

### Getting Help:
- **Twilio**: https://support.twilio.com/
- **SendGrid**: https://support.sendgrid.com/
- **TextLocal**: https://www.textlocal.in/support/

## 🎯 Next Steps

After setting up real-time OTP:

1. **Monitor Usage**: Track SMS/Email costs
2. **Optimize Delivery**: A/B test different templates
3. **Add Features**: 
   - Voice OTP for accessibility
   - WhatsApp OTP integration
   - Push notifications
4. **Scale**: Implement multiple provider failover

Your Insurance Portal will now have production-ready, real-time OTP delivery! 🚀
