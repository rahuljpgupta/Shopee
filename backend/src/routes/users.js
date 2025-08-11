const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const db = require('../utils/database');
const { validateId, validateEmail, validatePhone } = require('../utils/validation');
const { hashPassword } = require('../utils/helpers');

// Get user profile
router.get('/profile', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const users = await db.read('users');
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Remove sensitive data
  const { password, ...userProfile } = user;

  res.json({
    success: true,
    data: userProfile
  });
}));

// Update user profile
router.put('/profile', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { firstName, lastName, email, phone, address } = req.body;

  // Validate email and phone if provided
  if (email && !validateEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email format'
    });
  }

  if (phone && !validatePhone(phone)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid phone format'
    });
  }

  const users = await db.read('users');
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Check if email/phone already exists (excluding current user)
  if (email) {
    const emailExists = users.find(u => u.email === email && u.id !== userId);
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }
  }

  if (phone) {
    const phoneExists = users.find(u => u.phone === phone && u.id !== userId);
    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: 'Phone number already registered'
      });
    }
  }

  // Update user profile
  const updatedUser = {
    ...users[userIndex],
    ...(firstName && { firstName }),
    ...(lastName && { lastName }),
    ...(email && { email }),
    ...(phone && { phone }),
    ...(address && { address }),
    updatedAt: new Date().toISOString()
  };

  users[userIndex] = updatedUser;
  await db.write('users', users);

  // Remove password from response
  const { password, ...userProfile } = updatedUser;

  res.json({
    success: true,
    data: userProfile,
    message: 'Profile updated successfully'
  });
}));

// Change password
router.put('/password', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current password and new password are required'
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long'
    });
  }

  const users = await db.read('users');
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const user = users[userIndex];

  // Verify current password
  const bcrypt = require('bcryptjs');
  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isCurrentPasswordValid) {
    return res.status(400).json({
      success: false,
      message: 'Current password is incorrect'
    });
  }

  // Hash new password
  const hashedNewPassword = await hashPassword(newPassword);

  // Update password
  users[userIndex].password = hashedNewPassword;
  users[userIndex].updatedAt = new Date().toISOString();

  await db.write('users', users);

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
}));

// Get all users (Admin only)
router.get('/', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, role } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  let users = await db.read('users');

  // Filter by search term
  if (search) {
    const searchTerm = search.toLowerCase();
    users = users.filter(u => 
      u.firstName?.toLowerCase().includes(searchTerm) ||
      u.lastName?.toLowerCase().includes(searchTerm) ||
      u.email?.toLowerCase().includes(searchTerm) ||
      u.phone?.includes(searchTerm)
    );
  }

  // Filter by role
  if (role) {
    users = users.filter(u => u.role === role);
  }

  // Sort by created date (newest first)
  users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Remove passwords from response
  const usersWithoutPasswords = users.map(({ password, ...user }) => user);

  const totalUsers = usersWithoutPasswords.length;
  const paginatedUsers = usersWithoutPasswords.slice(skip, skip + limitNum);

  res.json({
    success: true,
    data: {
      users: paginatedUsers,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalUsers / limitNum),
        totalUsers,
        hasNext: skip + limitNum < totalUsers,
        hasPrev: pageNum > 1
      }
    }
  });
}));

// Get single user (Admin only)
router.get('/:id', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID'
    });
  }

  const users = await db.read('users');
  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Remove password from response
  const { password, ...userProfile } = user;

  res.json({
    success: true,
    data: userProfile
  });
}));

// Update user role (Admin only)
router.patch('/:id/role', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID'
    });
  }

  const validRoles = ['user', 'admin'];
  if (!role || !validRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid role. Must be "user" or "admin"'
    });
  }

  const users = await db.read('users');
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Prevent admin from changing their own role
  if (users[userIndex].id === req.user.id) {
    return res.status(400).json({
      success: false,
      message: 'Cannot change your own role'
    });
  }

  users[userIndex].role = role;
  users[userIndex].updatedAt = new Date().toISOString();

  await db.write('users', users);

  // Remove password from response
  const { password, ...userProfile } = users[userIndex];

  res.json({
    success: true,
    data: userProfile,
    message: 'User role updated successfully'
  });
}));

// Delete user account
router.delete('/profile', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({
      success: false,
      message: 'Password is required to delete account'
    });
  }

  const users = await db.read('users');
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const user = users[userIndex];

  // Verify password
  const bcrypt = require('bcryptjs');
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      success: false,
      message: 'Incorrect password'
    });
  }

  // Remove user
  users.splice(userIndex, 1);
  await db.write('users', users);

  // Clean up user's cart
  const carts = await db.read('carts');
  const cartIndex = carts.findIndex(c => c.userId === userId);
  if (cartIndex > -1) {
    carts.splice(cartIndex, 1);
    await db.write('carts', carts);
  }

  res.json({
    success: true,
    message: 'Account deleted successfully'
  });
}));

module.exports = router;
