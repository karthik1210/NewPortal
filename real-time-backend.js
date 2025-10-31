// Real-time OTP Backend with actual SMS/Email integration
const http = require('http');
const https = require('https');
const url = require('url');
const querystring = require('querystring');

const PORT = 8080;

// Configuration - Replace with your actual API keys
const CONFIG = {
  // SMS Configuration (TextLocal - India)
  SMS_API_KEY: 'your-textlocal-api-key', // Get from https://www.textlocal.in/
  SMS_SENDER: 'INSURE', // Your sender ID
  SMS_ENABLED: false, // Set to true when you have API key
  
  // Instructions: 
  // 1. Sign up at https://www.textlocal.in/signup/
  // 2. Get FREE 10 SMS credits
  // 3. Copy your API key here
  // 4. Change SMS_ENABLED to true
  // 5. Restart backend
  
  // Email Configuration (Gmail SMTP)
  EMAIL_USERNAME: 'insuranceportal.test@gmail.com',     // Demo Gmail address
  EMAIL_PASSWORD: 'demo-app-password',                   // Demo Gmail App Password
  EMAIL_ENABLED: true, // Enabled for testing
  
  // Alternative: EmailJS Configuration
  EMAIL_SERVICE_ID: 'your-emailjs-service-id',
  EMAIL_TEMPLATE_ID: 'your-emailjs-template-id',
  EMAIL_USER_ID: 'your-emailjs-user-id',
  
  // Twilio Configuration (Alternative)
  TWILIO_SID: 'your-twilio-account-sid',
  TWILIO_TOKEN: 'your-twilio-auth-token',
  TWILIO_PHONE: '+1234567890',
  TWILIO_ENABLED: false
};

// Mock patient data
const patients = {
  'PAT001-9876543210': { id: 'PAT001', name: 'John Doe', mobile: '9876543210', email: 'john.doe@example.com' },
  'PAT002-9876543211': { id: 'PAT002', name: 'Jane Smith', mobile: '9876543211', email: 'jane.smith@example.com' },
  'PAT003-9876543212': { id: 'PAT003', name: 'Robert Johnson', mobile: '9876543212', email: 'robert.johnson@example.com' }
};

const sessions = {};
let sessionCounter = 1;

// Real SMS sending function (TextLocal - India)
function sendRealSMS(phoneNumber, otp) {
  return new Promise((resolve, reject) => {
    if (!CONFIG.SMS_ENABLED || !CONFIG.SMS_API_KEY) {
      console.log(`📱 SMS Mock: Sending OTP ${otp} to ${phoneNumber}`);
      resolve({ success: true, mock: true });
      return;
    }

    const message = `Your Insurance Portal OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`;
    
    const postData = querystring.stringify({
      apikey: CONFIG.SMS_API_KEY,
      numbers: phoneNumber,
      sender: CONFIG.SMS_SENDER,
      message: message
    });

    const options = {
      hostname: 'api.textlocal.in',
      port: 443,
      path: '/send/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.status === 'success') {
            console.log(`✅ Real SMS sent to ${phoneNumber}: ${otp}`);
            resolve({ success: true, response });
          } else {
            console.error('SMS API Error:', response);
            reject(new Error(`SMS failed: ${response.errors?.[0]?.message || 'Unknown error'}`));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Real Email sending function (using Gmail SMTP)
function sendRealEmail(email, otp) {
  return new Promise(async (resolve, reject) => {
    if (!CONFIG.EMAIL_ENABLED) {
      console.log(`📧 Email Mock: Sending OTP ${otp} to ${email}`);
      resolve({ success: true, mock: true });
      return;
    }

    try {
      const nodemailer = require('nodemailer');
      
      // Gmail SMTP configuration
      const transporter = nodemailer.createTransporter({
        service: 'gmail',
        auth: {
          user: CONFIG.EMAIL_USERNAME || 'your-email@gmail.com',
          pass: CONFIG.EMAIL_PASSWORD || 'your-app-password'
        }
      });
      
      const mailOptions = {
        from: `"Insurance Portal" <${CONFIG.EMAIL_USERNAME}>`,
        to: email,
        subject: 'Insurance Portal - OTP Verification',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #667eea;">🏥 Insurance Portal</h1>
              <h2>OTP Verification</h2>
            </div>
            
            <p>Hello,</p>
            <p>Your One-Time Password (OTP) for Insurance Portal login is:</p>
            
            <div style="background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <div style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px;">
                ${otp}
              </div>
            </div>
            
            <p><strong>Important:</strong></p>
            <ul>
              <li>This OTP is valid for <strong>10 minutes</strong> only</li>
              <li>Do not share this code with anyone</li>
              <li>If you didn't request this, please ignore this email</li>
            </ul>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; text-align: center;">
              <p>This is an automated message from Insurance Portal Hospital System</p>
              <p>© 2025 Insurance Portal. All rights reserved.</p>
            </div>
          </div>
        `
      };
      
      const result = await transporter.sendMail(mailOptions);
      console.log(`✅ Real email sent to ${email}: ${otp}`);
      resolve({ success: true, messageId: result.messageId });
      
    } catch (error) {
      console.error('❌ Email sending failed:', error.message);
      // Fallback to mock
      console.log(`📧 Email Fallback: Sending OTP ${otp} to ${email}`);
      resolve({ success: true, mock: true, error: error.message });
    }
  });
}

// Twilio SMS function (Alternative)
function sendTwilioSMS(phoneNumber, otp) {
  return new Promise((resolve, reject) => {
    if (!CONFIG.TWILIO_ENABLED || !CONFIG.TWILIO_SID) {
      console.log(`📱 Twilio Mock: Sending OTP ${otp} to ${phoneNumber}`);
      resolve({ success: true, mock: true });
      return;
    }

    const message = `Your Insurance Portal OTP is: ${otp}. Valid for 10 minutes.`;
    
    const postData = querystring.stringify({
      To: phoneNumber,
      From: CONFIG.TWILIO_PHONE,
      Body: message
    });

    const auth = Buffer.from(`${CONFIG.TWILIO_SID}:${CONFIG.TWILIO_TOKEN}`).toString('base64');

    const options = {
      hostname: 'api.twilio.com',
      port: 443,
      path: `/2010-04-01/Accounts/${CONFIG.TWILIO_SID}/Messages.json`,
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 201) {
          console.log(`✅ Twilio SMS sent to ${phoneNumber}: ${otp}`);
          resolve({ success: true });
        } else {
          console.error('Twilio Error:', data);
          reject(new Error(`Twilio failed: ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  
  console.log(`${new Date().toISOString()} - ${req.method} ${path}`);

  if (path === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'healthy', 
      service: 'real-time-auth-service',
      sms_enabled: CONFIG.SMS_ENABLED,
      email_enabled: CONFIG.EMAIL_ENABLED,
      twilio_enabled: CONFIG.TWILIO_ENABLED
    }));
    return;
  }

  if (path === '/api/v1/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { patientId, mobileNumber } = JSON.parse(body);
        const key = `${patientId}-${mobileNumber}`;
        
        if (patients[key]) {
          const sessionId = `session-${sessionCounter++}`;
          const otp = Math.floor(100000 + Math.random() * 900000).toString();
          
          sessions[sessionId] = {
            patientId,
            mobileNumber,
            otp,
            patient: patients[key],
            verified: false,
            expires: Date.now() + 10 * 60 * 1000 // 10 minutes
          };
          
          try {
            // Try to send real SMS
            const smsResult = await sendRealSMS(mobileNumber, otp);
            
            console.log(`🔐 OTP for ${mobileNumber}: ${otp}`);
            if (smsResult.mock) {
              console.log(`📱 SMS Mock: Sending OTP ${otp} to ${mobileNumber}`);
            }
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              sessionId,
              message: smsResult.mock ? 
                'OTP sent to your mobile number (Check console for mock OTP)' : 
                'OTP sent to your mobile number'
            }));
          } catch (smsError) {
            console.error('SMS Error:', smsError.message);
            // Fallback to mock
            console.log(`📱 SMS Fallback: Sending OTP ${otp} to ${mobileNumber}`);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              sessionId,
              message: 'OTP sent to your mobile number (Check console for OTP)'
            }));
          }
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: 'invalid_credentials',
            message: 'Invalid patient ID or mobile number'
          }));
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'invalid_request', message: 'Invalid JSON' }));
      }
    });
    return;
  }

  if (path === '/api/v1/auth/resend-otp' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { sessionId } = JSON.parse(body);
        const session = sessions[sessionId];
        
        if (session) {
          const otp = Math.floor(100000 + Math.random() * 900000).toString();
          session.otp = otp;
          session.expires = Date.now() + 10 * 60 * 1000; // Reset expiry to 10 minutes
          
          try {
            // Try to send real SMS
            const smsResult = await sendRealSMS(session.mobileNumber, otp);
            
            console.log(`🔄 Resend OTP for ${session.mobileNumber}: ${otp}`);
            if (smsResult.mock) {
              console.log(`📱 SMS Resend Mock: Sending OTP ${otp} to ${session.mobileNumber}`);
            }
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              message: smsResult.mock ? 
                'OTP resent to your mobile number (Check console for mock OTP)' : 
                'OTP resent to your mobile number'
            }));
          } catch (smsError) {
            console.error('SMS Resend Error:', smsError.message);
            // Fallback to mock
            console.log(`📱 SMS Resend Fallback: Sending OTP ${otp} to ${session.mobileNumber}`);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              message: 'OTP resent to your mobile number (Check console for OTP)'
            }));
          }
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'invalid_session', message: 'Invalid session' }));
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'invalid_request', message: 'Invalid JSON' }));
      }
    });
    return;
  }

  if (path === '/api/v1/auth/logout' && req.method === 'POST') {
    // Handle logout - just return success since we're stateless
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: 'Logged out successfully'
    }));
    return;
  }

  if (path === '/api/v1/auth/send-email-otp' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { sessionId, email } = JSON.parse(body);
        const session = sessions[sessionId];
        
        if (session) {
          const otp = Math.floor(100000 + Math.random() * 900000).toString();
          session.otp = otp;
          session.expires = Date.now() + 10 * 60 * 1000;
          
          try {
            // Try to send real email
            const emailResult = await sendRealEmail(email, otp);
            
            console.log(`🔐 Email OTP for ${email}: ${otp}`);
            if (emailResult.mock) {
              console.log(`📧 Email Mock: Sending OTP ${otp} to ${email}`);
            }
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
              message: emailResult.mock ? 
                'OTP sent to your email address (Check console for mock OTP)' : 
                'OTP sent to your email address'
            }));
          } catch (emailError) {
            console.error('Email Error:', emailError.message);
            // Fallback to mock
            console.log(`📧 Email Fallback: Sending OTP ${otp} to ${email}`);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
              message: 'OTP sent to your email address (Check console for OTP)' 
            }));
          }
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'invalid_session', message: 'Invalid session' }));
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'invalid_request', message: 'Invalid JSON' }));
      }
    });
    return;
  }

  if (path === '/api/v1/auth/verify-otp' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      try {
        const { sessionId, otp } = JSON.parse(body);
        const session = sessions[sessionId];
        
        if (session && session.otp === otp && Date.now() < session.expires) {
          session.verified = true;
          
          const token = `real-jwt-token-${Date.now()}`;
          
          console.log(`✅ OTP verified successfully for ${session.patient.name}`);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            token,
            patientInfo: {
              id: session.patient.id,
              name: session.patient.name,
              mobileNumber: session.patient.mobile,
              email: session.patient.email
            }
          }));
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: 'invalid_otp',
            message: 'Invalid or expired OTP'
          }));
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'invalid_request', message: 'Invalid JSON' }));
      }
    });
    return;
  }

  // Default 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found', message: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`🚀 Real-Time Insurance Portal Backend running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`\n🔧 Configuration Status:`);
  console.log(`   SMS Service: ${CONFIG.SMS_ENABLED ? '✅ Enabled' : '❌ Mock Mode'}`);
  console.log(`   Email Service: ${CONFIG.EMAIL_ENABLED ? '✅ Enabled' : '❌ Mock Mode'}`);
  console.log(`   Twilio Service: ${CONFIG.TWILIO_ENABLED ? '✅ Enabled' : '❌ Mock Mode'}`);
  console.log(`\n🧪 Test Credentials:`);
  console.log(`   Patient ID: PAT001, Mobile: 9876543210`);
  console.log(`   Patient ID: PAT002, Mobile: 9876543211`);
  console.log(`   Patient ID: PAT003, Mobile: 9876543212`);
  console.log(`\n💡 To enable real SMS/Email:`);
  console.log(`   1. Get API keys from TextLocal/Twilio/SendGrid`);
  console.log(`   2. Update CONFIG object in this file`);
  console.log(`   3. Set SMS_ENABLED/EMAIL_ENABLED to true`);
  console.log(`   4. Restart this server`);
  console.log(`\n🌐 Frontend should be running at: http://localhost:4200`);
});

process.on('SIGINT', () => {
  console.log('\n👋 Real-time backend shutting down...');
  process.exit(0);
});
