const productService = require('../services/productService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route POST /api/products (Farmer)
exports.createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.user._id, req.body);
    res.status(201).json({ message: 'Product created', product });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products (Public)
exports.listProducts = async (req, res) => {
  try {
    const result = await productService.listProducts(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products/:id (Public)
exports.getProduct = async (req, res) => {
  try {
    const product = await productService.getProduct(req.params.id);
    res.json(product);
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/products/:id (Farmer, owner only)
exports.updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(req.user._id, req.params.id, req.body);
    res.json({ message: 'Product updated', product });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products/mine (Farmer)
exports.listMyProducts = async (req, res) => {
  try {
    const products = await productService.listMyProducts(req.user._id);
    res.json(products);
  } catch (error) { handleError(res, error); }
};
