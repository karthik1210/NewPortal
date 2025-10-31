// Quick Gmail SMTP setup for real email delivery
const nodemailer = require('nodemailer');

// Gmail SMTP configuration
const emailConfig = {
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com',        // Your Gmail address
    pass: 'your-app-password'            // Gmail App Password (not regular password)
  }
};

// Function to send real email
async function sendRealGmailOTP(toEmail, otp) {
  try {
    const transporter = nodemailer.createTransporter(emailConfig);
    
    const mailOptions = {
      from: `"Insurance Portal" <${emailConfig.auth.user}>`,
      to: toEmail,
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
    console.log('✅ Real email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw error;
  }
}

// Test function
async function testEmailSending() {
  const testOTP = '123456';
  const testEmail = 'karti49@yopmail.com';
  
  console.log(`📧 Testing email to: ${testEmail}`);
  console.log(`🔐 Test OTP: ${testOTP}`);
  
  try {
    await sendRealGmailOTP(testEmail, testOTP);
    console.log('🎉 Email test successful!');
  } catch (error) {
    console.log('❌ Email test failed:', error.message);
    console.log('\n💡 Setup Instructions:');
    console.log('1. Update emailConfig with your Gmail credentials');
    console.log('2. Enable 2FA on Gmail');
    console.log('3. Generate App Password: https://myaccount.google.com/apppasswords');
    console.log('4. Use App Password (not regular password)');
  }
}

// Export for use in main backend
module.exports = { sendRealGmailOTP };

// Run test if called directly
if (require.main === module) {
  testEmailSending();
}

/* 
SETUP INSTRUCTIONS:

1. Install nodemailer:
   npm install nodemailer

2. Update emailConfig above with:
   - Your Gmail address
   - Your Gmail App Password (not regular password)

3. Generate Gmail App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Enable 2FA first if not enabled
   - Generate app password for "Mail"
   - Use that 16-character password

4. Test:
   node enable-real-email.js

5. Integrate with main backend by updating real-time-backend.js
*/
