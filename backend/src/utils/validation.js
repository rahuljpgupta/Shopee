const Joi = require('joi');

// Email validation
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation (supports various formats)
const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

// ID validation (UUID format)
const validateId = (id) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

// Product validation schema
const productSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  description: Joi.string().min(1).max(2000).required(),
  price: Joi.number().positive().required(),
  category: Joi.string().min(1).max(100).required(),
  stock: Joi.number().integer().min(0).required(),
  images: Joi.array().items(Joi.string().uri()).min(1).required(),
  dimensions: Joi.object({
    length: Joi.number().positive(),
    width: Joi.number().positive(),
    height: Joi.number().positive(),
    weight: Joi.number().positive()
  }),
  material: Joi.string().max(100),
  origin: Joi.string().max(100),
  period: Joi.string().max(100),
  condition: Joi.string().valid('excellent', 'good', 'fair', 'poor'),
  featured: Joi.boolean().default(false),
  tags: Joi.array().items(Joi.string().max(50))
});

// Partial product validation for updates
const partialProductSchema = Joi.object({
  name: Joi.string().min(1).max(255),
  description: Joi.string().min(1).max(2000),
  price: Joi.number().positive(),
  category: Joi.string().min(1).max(100),
  stock: Joi.number().integer().min(0),
  images: Joi.array().items(Joi.string().uri()).min(1),
  dimensions: Joi.object({
    length: Joi.number().positive(),
    width: Joi.number().positive(),
    height: Joi.number().positive(),
    weight: Joi.number().positive()
  }),
  material: Joi.string().max(100),
  origin: Joi.string().max(100),
  period: Joi.string().max(100),
  condition: Joi.string().valid('excellent', 'good', 'fair', 'poor'),
  featured: Joi.boolean(),
  tags: Joi.array().items(Joi.string().max(50))
});

// User validation schema
const userSchema = Joi.object({
  firstName: Joi.string().min(1).max(50).required(),
  lastName: Joi.string().min(1).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
  address: Joi.object({
    street: Joi.string().max(255),
    city: Joi.string().max(100),
    state: Joi.string().max(100),
    postalCode: Joi.string().max(20),
    country: Joi.string().max(100)
  })
});

// Order validation schema
const orderSchema = Joi.object({
  shippingAddress: Joi.object({
    fullName: Joi.string().min(1).max(100).required(),
    address: Joi.string().min(1).max(255).required(),
    city: Joi.string().min(1).max(100).required(),
    state: Joi.string().max(100),
    postalCode: Joi.string().min(1).max(20).required(),
    country: Joi.string().max(100).default('India'),
    phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required()
  }).required(),
  paymentMethod: Joi.string().valid('credit_card', 'debit_card', 'upi', 'net_banking', 'cod').required(),
  notes: Joi.string().max(500).allow('')
});

// Validation functions
const validateProduct = (data, isPartial = false) => {
  const schema = isPartial ? partialProductSchema : productSchema;
  const { error, value } = schema.validate(data);
  
  return {
    isValid: !error,
    errors: error ? error.details.map(detail => detail.message) : [],
    data: value
  };
};

const validateUser = (data) => {
  const { error, value } = userSchema.validate(data);
  
  return {
    isValid: !error,
    errors: error ? error.details.map(detail => detail.message) : [],
    data: value
  };
};

const validateOrder = (data) => {
  const { error, value } = orderSchema.validate(data);
  
  return {
    isValid: !error,
    errors: error ? error.details.map(detail => detail.message) : [],
    data: value
  };
};

// OTP validation
const validateOTP = (otp) => {
  const otpRegex = /^\d{6}$/;
  return otpRegex.test(otp);
};

// Password strength validation
const validatePasswordStrength = (password) => {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  const score = Object.values(checks).filter(Boolean).length;
  
  return {
    isStrong: score >= 3,
    score,
    checks,
    suggestions: [
      !checks.length && 'Password should be at least 8 characters long',
      !checks.uppercase && 'Include at least one uppercase letter',
      !checks.lowercase && 'Include at least one lowercase letter',
      !checks.number && 'Include at least one number',
      !checks.special && 'Include at least one special character'
    ].filter(Boolean)
  };
};

module.exports = {
  validateEmail,
  validatePhone,
  validateId,
  validateProduct,
  validateUser,
  validateOrder,
  validateOTP,
  validatePasswordStrength
};
