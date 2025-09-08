// controllers/productController.js

import Product from '../model/ProductModel.js';
import Category from '../model/CategoryModel.js';

// Create Product with images
export const createProduct = async (req, res) => {
  try {
    // Handle uploaded images
    let imagePaths = [];
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `/uploads/${file.filename}`);
    }

    const productData = {
      ...req.body,
      images: imagePaths,
    };

    const product = await Product.create(productData);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// List Products with filters + pagination
export const listProducts = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, q, minPrice, maxPrice } = req.query;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 12;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (q) filter.title = { $regex: q, $options: 'i' };

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('category', 'name slug');

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Single Product
export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Product (with optional new images)
export const updateProduct = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // If new images uploaded, append or replace
    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map((file) => `/uploads/${file.filename}`);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
