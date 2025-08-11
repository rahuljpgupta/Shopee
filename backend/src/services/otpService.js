const twilio = require('twilio');
const nodemailer = require('nodemailer');
const { generateOTP } = require('../utils/helpers');
const { appendToJSON, findOneInJSON, deleteFromJSON } = require('../utils/database');

// Initialize Twilio client
let twilioClient;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  console.warn('Twilio not configured properly. SMS OTP will not work.');
}

// Initialize Email transporter
let emailTransporter;
try {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    emailTransporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }
} catch (error) {
  console.warn('Email not configured properly. Email OTP will not work.');
}

// Store OTP (in production, use Redis or database)
const storeOTP = async (identifier, otp, type) => {
  const otpRecord = {
    identifier,
    otp,
    type,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + parseInt(process.env.OTP_EXPIRES_IN || 300000)).toISOString()
  };

  await appendToJSON('otps.json', otpRecord);
  
  // Clean up expired OTPs (simple cleanup)
  setTimeout(() => {
    cleanupExpiredOTPs();
  }, 1000);

  return otpRecord;
};

// Verify OTP
const verifyOTP = async (identifier, otp, type) => {
  const otpRecord = await findOneInJSON('otps.json', { identifier, otp, type });
  
  if (!otpRecord) {
    return { success: false, message: 'Invalid OTP' };
  }

  // Check if OTP is expired
  if (new Date() > new Date(otpRecord.expiresAt)) {
    return { success: false, message: 'OTP has expired' };
  }

  // Delete used OTP
  const otps = await require('../utils/database').readFromJSON('otps.json');
  const filteredOTPs = otps.filter(o => 
    !(o.identifier === identifier && o.otp === otp && o.type === type)
  );
  await require('../utils/database').writeToJSON('otps.json', filteredOTPs);

  return { success: true, message: 'OTP verified successfully' };
};

// Send SMS OTP
const sendSMSOTP = async (phoneNumber, otp) => {
  if (!twilioClient) {
    console.log(`Mock SMS OTP to ${phoneNumber}: ${otp}`);
    return { success: true, message: 'OTP sent via SMS (Mock)' };
  }

  try {
    await twilioClient.messages.create({
      body: `Your RaviKart verification code is: ${otp}. Valid for 5 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });

    return { success: true, message: 'OTP sent via SMS' };
  } catch (error) {
    console.error('SMS sending error:', error);
    return { success: false, message: 'Failed to send SMS' };
  }
};

// Send Email OTP
const sendEmailOTP = async (email, otp) => {
  if (!emailTransporter) {
    console.log(`Mock Email OTP to ${email}: ${otp}`);
    return { success: true, message: 'OTP sent via Email (Mock)' };
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'RaviKart - Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">RaviKart Verification Code</h2>
          <p>Your verification code is:</p>
          <div style="background-color: #f5f5f5; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #333;">
            ${otp}
          </div>
          <p style="color: #666; margin-top: 20px;">This code will expire in 5 minutes.</p>
          <p style="color: #666;">If you didn't request this code, please ignore this email.</p>
        </div>
      `
    };

    await emailTransporter.sendMail(mailOptions);
    return { success: true, message: 'OTP sent via Email' };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, message: 'Failed to send email' };
  }
};

// Generate and send OTP
const generateAndSendOTP = async (identifier, type) => {
  const otp = generateOTP();
  
  // Store OTP
  await storeOTP(identifier, otp, type);

  // Send OTP based on type
  let result;
  if (type === 'phone') {
    result = await sendSMSOTP(identifier, otp);
  } else if (type === 'email') {
    result = await sendEmailOTP(identifier, otp);
  } else {
    return { success: false, message: 'Invalid OTP type' };
  }

  return result;
};

// Clean up expired OTPs
const cleanupExpiredOTPs = async () => {
  try {
    const otps = await require('../utils/database').readFromJSON('otps.json');
    const validOTPs = otps.filter(otp => new Date() <= new Date(otp.expiresAt));
    await require('../utils/database').writeToJSON('otps.json', validOTPs);
  } catch (error) {
    console.error('Error cleaning up OTPs:', error);
  }
};

module.exports = {
  generateAndSendOTP,
  verifyOTP,
  cleanupExpiredOTPs
};
