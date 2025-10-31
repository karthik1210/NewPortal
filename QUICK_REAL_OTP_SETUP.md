# Quick Real-Time OTP Setup (5 Minutes)

Get real SMS and Email OTP working in just 5 minutes!

## 🚀 **Option 1: TextLocal SMS (India) - FREE TRIAL**

### Step 1: Get Free API Key
1. **Visit**: https://www.textlocal.in/signup/
2. **Sign up** with your email
3. **Verify** your account
4. **Get 10 FREE SMS** credits immediately
5. **Copy your API Key** from dashboard

### Step 2: Configure Backend
1. **Stop current backend** (Ctrl+C in terminal)
2. **Edit** `real-time-backend.js`:
   ```javascript
   const CONFIG = {
     SMS_API_KEY: 'your-actual-api-key-here', // Paste your TextLocal API key
     SMS_SENDER: 'INSURE',
     SMS_ENABLED: true, // Change to true
     // ... rest stays same
   };
   ```
3. **Save the file**

### Step 3: Start Real-Time Backend
```bash
node real-time-backend.js
```

### Step 4: Test with Real Phone Number
1. **Go to**: http://localhost:4200
2. **Login with**: PAT001 and **YOUR REAL MOBILE NUMBER** (with +91)
3. **You'll receive REAL SMS** on your phone! 📱

---

## 🚀 **Option 2: Twilio SMS (International) - $15 FREE CREDIT**

### Step 1: Get Free Twilio Account
1. **Visit**: https://www.twilio.com/try-twilio
2. **Sign up** and verify your phone
3. **Get $15 FREE credit** (enough for 2000+ SMS)
4. **Get a phone number** from console
5. **Copy credentials**:
   - Account SID
   - Auth Token
   - Phone Number

### Step 2: Configure Backend
```javascript
const CONFIG = {
  TWILIO_SID: 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  TWILIO_TOKEN: 'your-auth-token',
  TWILIO_PHONE: '+1234567890', // Your Twilio number
  TWILIO_ENABLED: true,
  // ... rest stays same
};
```

---

## 📧 **Option 3: Real Email (EmailJS) - FREE**

### Step 1: Setup EmailJS
1. **Visit**: https://www.emailjs.com/
2. **Create account** (free)
3. **Add email service** (Gmail/Outlook)
4. **Create email template**:
   ```
   Subject: Insurance Portal - OTP Verification
   Body: Your OTP is: {{otp}}. Valid for 10 minutes.
   ```
5. **Get credentials**:
   - Service ID
   - Template ID
   - User ID

### Step 2: Configure Backend
```javascript
const CONFIG = {
  EMAIL_SERVICE_ID: 'service_xxxxxxx',
  EMAIL_TEMPLATE_ID: 'template_xxxxxxx',
  EMAIL_USER_ID: 'user_xxxxxxxxxxxxxxx',
  EMAIL_ENABLED: true,
  // ... rest stays same
};
```

---

## ⚡ **Super Quick Test (30 Seconds)**

### Current Mock Backend → Real Backend

1. **Stop current backend**: Press Ctrl+C
2. **Start real-time backend**:
   ```bash
   node real-time-backend.js
   ```
3. **Test immediately**: Even without API keys, it shows you the setup status

### What You'll See:
```
🚀 Real-Time Insurance Portal Backend running on http://localhost:8080
📋 Health check: http://localhost:8080/health

🔧 Configuration Status:
   SMS Service: ❌ Mock Mode
   Email Service: ❌ Mock Mode
   Twilio Service: ❌ Mock Mode

💡 To enable real SMS/Email:
   1. Get API keys from TextLocal/Twilio/SendGrid
   2. Update CONFIG object in this file
   3. Set SMS_ENABLED/EMAIL_ENABLED to true
   4. Restart this server
```

---

## 🎯 **Production-Ready in 1 Hour**

### For Indian Users (Recommended):
1. **TextLocal SMS**: ₹0.25 per SMS
2. **Gmail SMTP**: Free email
3. **Total cost**: ~₹100/month for 400 SMS

### For International Users:
1. **Twilio SMS**: $0.0075 per SMS
2. **SendGrid Email**: Free tier (100/day)
3. **Total cost**: ~$10/month for 1000+ SMS

---

## 🔧 **Advanced Configuration**

### Multiple SMS Providers (Failover):
```javascript
// Try TextLocal first, fallback to Twilio
async function sendSMSWithFailover(phone, otp) {
  try {
    return await sendRealSMS(phone, otp); // TextLocal
  } catch (error) {
    console.log('TextLocal failed, trying Twilio...');
    return await sendTwilioSMS(phone, otp); // Twilio backup
  }
}
```

### Rate Limiting:
```javascript
const rateLimits = new Map();

function checkRateLimit(phoneNumber) {
  const key = phoneNumber;
  const now = Date.now();
  const attempts = rateLimits.get(key) || [];
  
  // Allow max 3 OTP per hour
  const recentAttempts = attempts.filter(time => now - time < 60 * 60 * 1000);
  
  if (recentAttempts.length >= 3) {
    throw new Error('Too many OTP requests. Try again later.');
  }
  
  recentAttempts.push(now);
  rateLimits.set(key, recentAttempts);
}
```

---

## 🚨 **Security Checklist**

- [ ] **API Keys**: Store in environment variables, not in code
- [ ] **Rate Limiting**: Max 3 OTP per phone per hour
- [ ] **Phone Validation**: Validate format before sending
- [ ] **OTP Expiry**: 10 minutes maximum
- [ ] **Logging**: Log all attempts for monitoring
- [ ] **HTTPS**: Use SSL in production
- [ ] **Backup Provider**: Have secondary SMS service

---

## 📱 **Test Right Now**

1. **Start the real-time backend**:
   ```bash
   node real-time-backend.js
   ```

2. **Go to frontend**: http://localhost:4200

3. **Login with**: PAT001 and 9876543210

4. **Check console** for OTP (mock mode)

5. **Add API key** to get real SMS! 🎉

**Ready to receive real OTP on your phone?** Just add your TextLocal API key and restart! 📱✨
