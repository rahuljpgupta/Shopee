const express = require('express');
const router = express.Router();
const { protect: authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const db = require('../utils/database');
const { validateId } = require('../utils/validation');

// Get user's cart
router.get('/', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const carts = await db.read('carts');
  const products = await db.read('products');
  
  let userCart = carts.find(c => c.userId === userId);
  
  if (!userCart) {
    userCart = {
      id: require('uuid').v4(),
      userId,
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    carts.push(userCart);
    await db.write('carts', carts);
  }

  // Populate cart items with product details
  const populatedItems = userCart.items.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product: product || null
    };
  }).filter(item => item.product); // Remove items with deleted products

  // Calculate totals
  const subtotal = populatedItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const totalItems = populatedItems.reduce((sum, item) => sum + item.quantity, 0);

  res.json({
    success: true,
    data: {
      id: userCart.id,
      items: populatedItems,
      subtotal,
      totalItems,
      updatedAt: userCart.updatedAt
    }
  });
}));

// Add item to cart
router.post('/items', authenticate, asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const userId = req.user.id;

  if (!validateId(productId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }

  if (typeof quantity !== 'number' || quantity < 1) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be a positive number'
    });
  }

  // Check if product exists and has enough stock
  const products = await db.read('products');
  const product = products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  if (product.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient stock available'
    });
  }

  const carts = await db.read('carts');
  let userCart = carts.find(c => c.userId === userId);

  if (!userCart) {
    userCart = {
      id: require('uuid').v4(),
      userId,
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    carts.push(userCart);
  }

  // Check if item already exists in cart
  const existingItemIndex = userCart.items.findIndex(item => item.productId === productId);

  if (existingItemIndex > -1) {
    // Update existing item
    const newQuantity = userCart.items[existingItemIndex].quantity + quantity;
    
    if (product.stock < newQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock available'
      });
    }

    userCart.items[existingItemIndex].quantity = newQuantity;
    userCart.items[existingItemIndex].updatedAt = new Date().toISOString();
  } else {
    // Add new item
    userCart.items.push({
      id: require('uuid').v4(),
      productId,
      quantity,
      addedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  userCart.updatedAt = new Date().toISOString();
  await db.write('carts', carts);

  res.json({
    success: true,
    message: 'Item added to cart successfully'
  });
}));

// Update cart item quantity
router.put('/items/:itemId', authenticate, asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;
  const userId = req.user.id;

  if (!validateId(itemId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid item ID'
    });
  }

  if (typeof quantity !== 'number' || quantity < 1) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be a positive number'
    });
  }

  const carts = await db.read('carts');
  const userCart = carts.find(c => c.userId === userId);

  if (!userCart) {
    return res.status(404).json({
      success: false,
      message: 'Cart not found'
    });
  }

  const itemIndex = userCart.items.findIndex(item => item.id === itemId);

  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Item not found in cart'
    });
  }

  // Check product stock
  const products = await db.read('products');
  const product = products.find(p => p.id === userCart.items[itemIndex].productId);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  if (product.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient stock available'
    });
  }

  userCart.items[itemIndex].quantity = quantity;
  userCart.items[itemIndex].updatedAt = new Date().toISOString();
  userCart.updatedAt = new Date().toISOString();

  await db.write('carts', carts);

  res.json({
    success: true,
    message: 'Cart item updated successfully'
  });
}));

// Remove item from cart
router.delete('/items/:itemId', authenticate, asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const userId = req.user.id;

  if (!validateId(itemId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid item ID'
    });
  }

  const carts = await db.read('carts');
  const userCart = carts.find(c => c.userId === userId);

  if (!userCart) {
    return res.status(404).json({
      success: false,
      message: 'Cart not found'
    });
  }

  const itemIndex = userCart.items.findIndex(item => item.id === itemId);

  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Item not found in cart'
    });
  }

  userCart.items.splice(itemIndex, 1);
  userCart.updatedAt = new Date().toISOString();

  await db.write('carts', carts);

  res.json({
    success: true,
    message: 'Item removed from cart successfully'
  });
}));

// Clear cart
router.delete('/', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const carts = await db.read('carts');
  const userCart = carts.find(c => c.userId === userId);

  if (!userCart) {
    return res.status(404).json({
      success: false,
      message: 'Cart not found'
    });
  }

  userCart.items = [];
  userCart.updatedAt = new Date().toISOString();

  await db.write('carts', carts);

  res.json({
    success: true,
    message: 'Cart cleared successfully'
  });
}));

module.exports = router;