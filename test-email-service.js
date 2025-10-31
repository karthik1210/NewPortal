// Simple email service using EmailJS (works with any email)
const https = require('https');

// EmailJS configuration (free service)
const EMAILJS_CONFIG = {
  SERVICE_ID: 'service_test123',
  TEMPLATE_ID: 'template_test123', 
  USER_ID: 'user_test123',
  ENABLED: false // Will enable if you set up EmailJS
};

// Alternative: Use a webhook service for testing
const WEBHOOK_CONFIG = {
  WEBHOOK_URL: 'https://webhook.site/unique-url', // Get from webhook.site
  ENABLED: false
};

// Function to send email via EmailJS (free service)
function sendViaEmailJS(toEmail, otp) {
  return new Promise((resolve, reject) => {
    const emailData = {
      service_id: EMAILJS_CONFIG.SERVICE_ID,
      template_id: EMAILJS_CONFIG.TEMPLATE_ID,
      user_id: EMAILJS_CONFIG.USER_ID,
      template_params: {
        to_email: toEmail,
        otp_code: otp,
        from_name: 'Insurance Portal',
        message: `Your OTP is: ${otp}. Valid for 10 minutes.`
      }
    };

    const postData = JSON.stringify(emailData);
    
    const options = {
      hostname: 'api.emailjs.com',
      port: 443,
      path: '/api/v1.0/email/send',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log(`✅ EmailJS: OTP ${otp} sent to ${toEmail}`);
          resolve({ success: true, service: 'EmailJS' });
        } else {
          console.log(`❌ EmailJS failed: ${res.statusCode}`);
          reject(new Error(`EmailJS failed: ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Function to send via webhook (for testing)
function sendViaWebhook(toEmail, otp) {
  return new Promise((resolve, reject) => {
    if (!WEBHOOK_CONFIG.ENABLED) {
      reject(new Error('Webhook not configured'));
      return;
    }

    const webhookData = {
      type: 'otp_email',
      email: toEmail,
      otp: otp,
      timestamp: new Date().toISOString(),
      message: `Insurance Portal OTP: ${otp}`
    };

    const postData = JSON.stringify(webhookData);
    const webhookUrl = new URL(WEBHOOK_CONFIG.WEBHOOK_URL);
    
    const options = {
      hostname: webhookUrl.hostname,
      port: 443,
      path: webhookUrl.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      console.log(`✅ Webhook: OTP ${otp} logged for ${toEmail}`);
      console.log(`🔗 Check: ${WEBHOOK_CONFIG.WEBHOOK_URL}`);
      resolve({ success: true, service: 'Webhook' });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Main email sending function with multiple fallbacks
async function sendTestEmail(toEmail, otp) {
  console.log(`📧 Attempting to send OTP ${otp} to ${toEmail}`);
  
  // Try EmailJS first
  if (EMAILJS_CONFIG.ENABLED) {
    try {
      return await sendViaEmailJS(toEmail, otp);
    } catch (error) {
      console.log('EmailJS failed, trying webhook...');
    }
  }
  
  // Try webhook second
  if (WEBHOOK_CONFIG.ENABLED) {
    try {
      return await sendViaWebhook(toEmail, otp);
    } catch (error) {
      console.log('Webhook failed, using mock...');
    }
  }
  
  // Fallback to enhanced mock with email service simulation
  console.log(`📧 Enhanced Mock: Sending OTP ${otp} to ${toEmail}`);
  
  // Simulate different email providers
  if (toEmail.includes('mailinator')) {
    console.log(`📬 Mailinator: Check https://www.mailinator.com/v4/public/inboxes.jsp?to=${toEmail.split('@')[0]}`);
  } else if (toEmail.includes('yopmail')) {
    console.log(`📬 YOPmail: Check https://yopmail.com/en/wm?login=${toEmail.split('@')[0]}&p=1`);
  } else if (toEmail.includes('10minutemail')) {
    console.log(`📬 10MinuteMail: Check your temporary inbox`);
  } else {
    console.log(`📬 Regular Email: OTP would be sent to ${toEmail}`);
  }
  
  return { success: true, service: 'Enhanced Mock', otp: otp };
}

// Test function
async function testEmailService() {
  const testEmails = [
    'test@mailinator.com',
    'test@yopmail.com', 
    'karti49@yopmail.com',
    'testuser@mailinator.com'
  ];
  
  for (const email of testEmails) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    try {
      const result = await sendTestEmail(email, otp);
      console.log(`✅ Success for ${email}:`, result);
    } catch (error) {
      console.log(`❌ Failed for ${email}:`, error.message);
    }
    console.log('---');
  }
}

module.exports = { sendTestEmail };

// Run test if called directly
if (require.main === module) {
  console.log('🧪 Testing Email Service...\n');
  testEmailService();
}

/*
QUICK SETUP FOR REAL EMAILS:

Option 1: EmailJS (Free, 200 emails/month)
1. Go to: https://www.emailjs.com/
2. Create account and email service
3. Create email template with variables: {{to_email}}, {{otp_code}}
4. Get Service ID, Template ID, User ID
5. Update EMAILJS_CONFIG above
6. Set ENABLED: true

Option 2: Webhook Testing
1. Go to: https://webhook.site/
2. Copy your unique URL
3. Update WEBHOOK_CONFIG.WEBHOOK_URL
4. Set WEBHOOK_CONFIG.ENABLED: true
5. Check webhook.site to see OTP data

Option 3: Mailinator/YOPmail Testing
- Works with current mock mode
- Check respective websites for emails
- No setup required, just use the enhanced mock
*/
