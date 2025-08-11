const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const db = require('../utils/database');
const { validateId } = require('../utils/validation');

// Get user's orders
router.get('/', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10, status } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  let orders = await db.read('orders');
  const products = await db.read('products');

  // Filter by user (unless admin)
  if (req.user.role !== 'admin') {
    orders = orders.filter(order => order.userId === userId);
  }

  // Filter by status if provided
  if (status) {
    orders = orders.filter(order => order.status === status);
  }

  // Sort by created date (newest first)
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Populate order items with product details
  const populatedOrders = orders.map(order => ({
    ...order,
    items: order.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        ...item,
        product: product || null
      };
    })
  }));

  const totalOrders = populatedOrders.length;
  const paginatedOrders = populatedOrders.slice(skip, skip + limitNum);

  res.json({
    success: true,
    data: {
      orders: paginatedOrders,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalOrders / limitNum),
        totalOrders,
        hasNext: skip + limitNum < totalOrders,
        hasPrev: pageNum > 1
      }
    }
  });
}));

// Get single order
router.get('/:id', authenticate, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid order ID'
    });
  }

  const orders = await db.read('orders');
  const products = await db.read('products');
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Check if user can access this order
  if (req.user.role !== 'admin' && order.userId !== userId) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Populate order items with product details
  const populatedOrder = {
    ...order,
    items: order.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        ...item,
        product: product || null
      };
    })
  };

  res.json({
    success: true,
    data: populatedOrder
  });
}));

// Create new order (checkout)
router.post('/', authenticate, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { shippingAddress, paymentMethod, notes } = req.body;

  // Validate required fields
  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.address || 
      !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.phone) {
    return res.status(400).json({
      success: false,
      message: 'Complete shipping address is required'
    });
  }

  if (!paymentMethod) {
    return res.status(400).json({
      success: false,
      message: 'Payment method is required'
    });
  }

  // Get user's cart
  const carts = await db.read('carts');
  const userCart = carts.find(c => c.userId === userId);

  if (!userCart || !userCart.items || userCart.items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Cart is empty'
    });
  }

  // Validate cart items and check stock
  const products = await db.read('products');
  const orderItems = [];
  let totalAmount = 0;

  for (const cartItem of userCart.items) {
    const product = products.find(p => p.id === cartItem.productId);
    
    if (!product) {
      return res.status(400).json({
        success: false,
        message: `Product ${cartItem.productId} not found`
      });
    }

    if (product.stock < cartItem.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${product.name}`
      });
    }

    const itemTotal = product.price * cartItem.quantity;
    totalAmount += itemTotal;

    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      total: itemTotal
    });
  }

  // Create order
  const orderId = require('uuid').v4();
  const order = {
    id: orderId,
    userId,
    orderNumber: `ORD-${Date.now()}`,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    notes: notes || '',
    subtotal: totalAmount,
    shippingCost: totalAmount > 1000 ? 0 : 50, // Free shipping over $1000
    tax: totalAmount * 0.1, // 10% tax
    totalAmount: totalAmount + (totalAmount > 1000 ? 0 : 50) + (totalAmount * 0.1),
    status: 'pending',
    paymentStatus: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Update product stock
  const productUpdates = userCart.items.map(cartItem => {
    const product = products.find(p => p.id === cartItem.productId);
    return {
      ...product,
      stock: product.stock - cartItem.quantity,
      updatedAt: new Date().toISOString()
    };
  });

  // Update products in database
  userCart.items.forEach(cartItem => {
    const productIndex = products.findIndex(p => p.id === cartItem.productId);
    if (productIndex > -1) {
      products[productIndex].stock -= cartItem.quantity;
      products[productIndex].updatedAt = new Date().toISOString();
    }
  });

  // Save order and updates
  const orders = await db.read('orders');
  orders.push(order);
  
  await db.write('orders', orders);
  await db.write('products', products);

  // Clear user's cart
  userCart.items = [];
  userCart.updatedAt = new Date().toISOString();
  await db.write('carts', carts);

  res.status(201).json({
    success: true,
    data: order,
    message: 'Order created successfully'
  });
}));

// Update order status (Admin only)
router.patch('/:id/status', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body;

  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid order ID'
    });
  }

  const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status'
    });
  }

  if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid payment status'
    });
  }

  const orders = await db.read('orders');
  const orderIndex = orders.findIndex(o => o.id === id);

  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Update order
  if (status) orders[orderIndex].status = status;
  if (paymentStatus) orders[orderIndex].paymentStatus = paymentStatus;
  orders[orderIndex].updatedAt = new Date().toISOString();

  await db.write('orders', orders);

  res.json({
    success: true,
    data: orders[orderIndex],
    message: 'Order status updated successfully'
  });
}));

// Cancel order
router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid order ID'
    });
  }

  const orders = await db.read('orders');
  const orderIndex = orders.findIndex(o => o.id === id);

  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  const order = orders[orderIndex];

  // Check if user can cancel this order
  if (req.user.role !== 'admin' && order.userId !== userId) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Check if order can be cancelled
  if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
    return res.status(400).json({
      success: false,
      message: 'Order cannot be cancelled'
    });
  }

  // Restore product stock
  const products = await db.read('products');
  order.items.forEach(item => {
    const productIndex = products.findIndex(p => p.id === item.productId);
    if (productIndex > -1) {
      products[productIndex].stock += item.quantity;
      products[productIndex].updatedAt = new Date().toISOString();
    }
  });

  // Update order status
  orders[orderIndex].status = 'cancelled';
  orders[orderIndex].updatedAt = new Date().toISOString();

  await db.write('orders', orders);
  await db.write('products', products);

  res.json({
    success: true,
    message: 'Order cancelled successfully'
  });
}));

module.exports = router;
