const express = require('express');
const router = express.Router();
const { protect: authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');
const db = require('../utils/database');
const { validateProduct, validateId } = require('../utils/validation');

// Get all products with pagination and filtering
router.get('/', asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    category, 
    minPrice, 
    maxPrice, 
    search,
    sortBy = 'name',
    sortOrder = 'asc'
  } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  let products = await db.read('products');
  
  // Apply filters
  if (category) {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  
  if (minPrice) {
    products = products.filter(p => p.price >= parseFloat(minPrice));
  }
  
  if (maxPrice) {
    products = products.filter(p => p.price <= parseFloat(maxPrice));
  }
  
  if (search) {
    const searchTerm = search.toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm) ||
      p.description.toLowerCase().includes(searchTerm) ||
      p.category.toLowerCase().includes(searchTerm)
    );
  }

  // Apply sorting
  products.sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }
    
    if (sortOrder === 'desc') {
      return bValue > aValue ? 1 : -1;
    }
    return aValue > bValue ? 1 : -1;
  });

  const totalProducts = products.length;
  const paginatedProducts = products.slice(skip, skip + limitNum);

  res.json({
    success: true,
    data: {
      products: paginatedProducts,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalProducts / limitNum),
        totalProducts,
        hasNext: skip + limitNum < totalProducts,
        hasPrev: pageNum > 1
      }
    }
  });
}));

// Get single product by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }

  const products = await db.read('products');
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  res.json({
    success: true,
    data: product
  });
}));

// Create new product (Admin only)
router.post('/', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const validation = validateProduct(req.body);
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  const products = await db.read('products');
  const newProduct = {
    id: require('uuid').v4(),
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  products.push(newProduct);
  await db.write('products', products);

  res.status(201).json({
    success: true,
    data: newProduct,
    message: 'Product created successfully'
  });
}));

// Update product (Admin only)
router.put('/:id', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }

  const validation = validateProduct(req.body, true); // partial validation for updates
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  const products = await db.read('products');
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  const updatedProduct = {
    ...products[productIndex],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  products[productIndex] = updatedProduct;
  await db.write('products', products);

  res.json({
    success: true,
    data: updatedProduct,
    message: 'Product updated successfully'
  });
}));

// Delete product (Admin only)
router.delete('/:id', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }

  const products = await db.read('products');
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  products.splice(productIndex, 1);
  await db.write('products', products);

  res.json({
    success: true,
    message: 'Product deleted successfully'
  });
}));

// Update product inventory (Admin only)
router.patch('/:id/inventory', authenticate, authorize(['admin']), asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;
  
  if (!validateId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }

  if (typeof stock !== 'number' || stock < 0) {
    return res.status(400).json({
      success: false,
      message: 'Stock must be a non-negative number'
    });
  }

  const products = await db.read('products');
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  products[productIndex].stock = stock;
  products[productIndex].updatedAt = new Date().toISOString();
  await db.write('products', products);

  res.json({
    success: true,
    data: products[productIndex],
    message: 'Product inventory updated successfully'
  });
}));

// Get product categories
router.get('/categories/list', asyncHandler(async (req, res) => {
  const products = await db.read('products');
  const categories = [...new Set(products.map(p => p.category))];

  res.json({
    success: true,
    data: categories
  });
}));

module.exports = router;
