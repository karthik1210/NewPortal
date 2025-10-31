// Simple Node.js mock backend for testing
const http = require('http');
const url = require('url');

const PORT = 8080;

// Mock patient data
const patients = {
  'PAT001-9876543210': { id: 'PAT001', name: 'John Doe', mobile: '9876543210', email: 'john.doe@example.com' },
  'PAT002-9876543211': { id: 'PAT002', name: 'Jane Smith', mobile: '9876543211', email: 'jane.smith@example.com' },
  'PAT003-9876543212': { id: 'PAT003', name: 'Robert Johnson', mobile: '9876543212', email: 'robert.johnson@example.com' }
};

// Mock sessions
const sessions = {};
let sessionCounter = 1;

const server = http.createServer((req, res) => {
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
    res.end(JSON.stringify({ status: 'healthy', service: 'mock-auth-service' }));
    return;
  }

  if (path === '/api/v1/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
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
          
          console.log(`🔐 OTP for ${mobileNumber}: ${otp}`);
          console.log(`📱 SMS Mock: Sending OTP ${otp} to ${mobileNumber}`);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            sessionId,
            message: 'OTP sent to your mobile number'
          }));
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

  if (path === '/api/v1/auth/verify-otp' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      try {
        const { sessionId, otp } = JSON.parse(body);
        const session = sessions[sessionId];
        
        if (session && session.otp === otp && Date.now() < session.expires) {
          session.verified = true;
          
          // Mock JWT token
          const token = `mock-jwt-token-${Date.now()}`;
          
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

  if (path === '/api/v1/auth/send-email-otp' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      try {
        const { sessionId, email } = JSON.parse(body);
        const session = sessions[sessionId];
        
        if (session) {
          const otp = Math.floor(100000 + Math.random() * 900000).toString();
          session.otp = otp;
          session.expires = Date.now() + 10 * 60 * 1000;
          
          console.log(`📧 Email Mock: Sending OTP ${otp} to ${email}`);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'OTP sent to your email address' }));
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

  // Default 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found', message: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`🚀 Mock Insurance Portal Backend running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`\n🧪 Test Credentials:`);
  console.log(`   Patient ID: PAT001, Mobile: 9876543210`);
  console.log(`   Patient ID: PAT002, Mobile: 9876543211`);
  console.log(`   Patient ID: PAT003, Mobile: 9876543212`);
  console.log(`\n💡 OTP codes will be displayed in this console`);
  console.log(`\n🌐 Frontend should be running at: http://localhost:4200`);
});

process.on('SIGINT', () => {
  console.log('\n👋 Mock backend shutting down...');
  process.exit(0);
});
