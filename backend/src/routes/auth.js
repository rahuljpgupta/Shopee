const express = require('express');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const { asyncHandler } = require('../middleware/error');
const { protect } = require('../middleware/auth');
const { generateAndSendOTP, verifyOTP } = require('../services/otpService');
const { 
  generateId, 
  isValidEmail, 
  isValidPhone, 
  formatPhoneNumber, 
  hashPassword, 
  verifyPassword 
} = require('../utils/helpers');
const { 
  readFromJSON, 
  appendToJSON, 
  findOneInJSON, 
  updateInJSON 
} = require('../utils/database');

const router = express.Router();

// Validation schemas
const sendOTPSchema = Joi.object({
  identifier: Joi.string().required(),
  type: Joi.string().valid('email', 'phone').required()
});

const verifyOTPSchema = Joi.object({
  identifier: Joi.string().required(),
  otp: Joi.string().length(6).required(),
  type: Joi.string().valid('email', 'phone').required(),
  action: Joi.string().valid('register', 'login').required(),
  userData: Joi.object({
    firstName: Joi.string().min(2).max(50),
    lastName: Joi.string().min(2).max(50),
    password: Joi.string().min(6)
  }).when('action', {
    is: 'register',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// @desc    Send OTP for registration/login
// @route   POST /api/auth/send-otp
// @access  Public
const sendOTP = asyncHandler(async (req, res) => {
  const { error } = sendOTPSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }

  const { identifier, type } = req.body;

  // Validate identifier format
  if (type === 'email' && !isValidEmail(identifier)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email format'
    });
  }

  if (type === 'phone' && !isValidPhone(identifier)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid phone number format'
    });
  }

  // Format phone number if needed
  const formattedIdentifier = type === 'phone' ? formatPhoneNumber(identifier) : identifier;

  // Send OTP
  const result = await generateAndSendOTP(formattedIdentifier, type);

  if (result.success) {
    res.status(200).json({
      success: true,
      message: result.message,
      identifier: formattedIdentifier
    });
  } else {
    res.status(500).json({
      success: false,
      message: result.message
    });
  }
});

// @desc    Verify OTP and login/register
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTPAndAuth = asyncHandler(async (req, res) => {
  const { error } = verifyOTPSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }

  const { identifier, otp, type, action, userData } = req.body;

  // Verify OTP
  const otpResult = await verifyOTP(identifier, otp, type);
  
  if (!otpResult.success) {
    return res.status(400).json({
      success: false,
      message: otpResult.message
    });
  }

  // Check if user exists
  const users = await readFromJSON('users.json');
  let user = users.find(u => 
    (type === 'email' && u.email === identifier) ||
    (type === 'phone' && u.phone === identifier)
  );

  if (action === 'register') {
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create new user
    const newUser = {
      id: generateId(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: type === 'email' ? identifier : null,
      phone: type === 'phone' ? identifier : null,
      password: userData.password ? hashPassword(userData.password) : null,
      role: 'user',
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await appendToJSON('users.json', newUser);
    
    // Remove password from response
    const { password, ...userResponse } = newUser;
    
    const token = generateToken(newUser.id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: userResponse
    });

  } else if (action === 'login') {
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found. Please register first.'
      });
    }

    // Update verification status
    await updateInJSON('users.json', user.id, { isVerified: true });
    
    // Remove password from response
    const { password, ...userResponse } = user;
    
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });
  }
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const { password, ...userResponse } = req.user;
  
  res.status(200).json({
    success: true,
    user: userResponse
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phone } = req.body;
  
  const updates = {};
  if (firstName) updates.firstName = firstName;
  if (lastName) updates.lastName = lastName;
  if (email && isValidEmail(email)) updates.email = email;
  if (phone && isValidPhone(phone)) updates.phone = formatPhoneNumber(phone);

  const updatedUser = await updateInJSON('users.json', req.user.id, updates);
  
  // Remove password from response
  const { password, ...userResponse } = updatedUser;

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: userResponse
  });
});

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTPAndAuth);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.put('/profile', protect, updateProfile);

module.exports = router;
