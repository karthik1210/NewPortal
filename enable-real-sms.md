# Enable Real SMS to Your Mobile Number

## 🚀 Quick Setup (5 minutes)

### Option 1: TextLocal (India) - FREE 10 SMS

1. **Sign up**: https://www.textlocal.in/signup/
2. **Verify account** with your mobile number
3. **Get FREE 10 SMS credits** immediately
4. **Copy API Key** from dashboard

### Option 2: Twilio (International) - $15 FREE Credit

1. **Sign up**: https://www.twilio.com/try-twilio
2. **Verify your phone number**
3. **Get $15 FREE credit** (enough for 2000+ SMS)
4. **Get phone number** from console
5. **Copy credentials**

## 🔧 Configuration

### For TextLocal (India):
Edit `real-time-backend.js`:
```javascript
const CONFIG = {
  SMS_API_KEY: 'your-actual-textlocal-api-key',
  SMS_SENDER: 'INSURE',
  SMS_ENABLED: true, // Change to true
  // ... rest stays same
};
```

### For Twilio (International):
```javascript
const CONFIG = {
  TWILIO_SID: 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  TWILIO_TOKEN: 'your-auth-token',
  TWILIO_PHONE: '+1234567890',
  TWILIO_ENABLED: true, // Change to true
  // ... rest stays same
};
```

## 📱 Testing with Your Mobile

1. **Update backend configuration**
2. **Restart backend**: `node real-time-backend.js`
3. **Go to**: http://localhost:4200
4. **Login with**: PAT001 and **YOUR REAL MOBILE NUMBER**
5. **Receive real SMS** on your phone! 📱

## 💡 Phone Number Format

- **India**: +919876543210 or 9876543210
- **US**: +1234567890
- **UK**: +447123456789
- **International**: Always include country code

## 🧪 Test Numbers

You can test with any of these formats:
- Your personal mobile: +91XXXXXXXXXX
- Family member's mobile: +91XXXXXXXXXX
- Any valid mobile number worldwide

## 💰 Cost

- **TextLocal**: ₹0.25 per SMS (~$0.003)
- **Twilio**: $0.0075 per SMS
- **Free credits**: Enough for extensive testing

## 🔒 Security

- OTP expires in 10 minutes
- Rate limited: Max 3 OTP per hour per number
- No OTP stored after verification
- Secure API key handling
