import Cart from '../model/CartModel.js';
import Product from '../model/ProductModel.js';

export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [], total: 0 });
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId, qty = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [], total: 0 });
    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx > -1) {
      cart.items[idx].qty += Number(qty);
      cart.items[idx].price = product.price;
    } else {
      cart.items.push({ product: productId, qty: Number(qty), price: product.price });
    }
    cart.total = cart.items.reduce((acc, it) => acc + it.qty * it.price, 0);
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateQty = async (req, res) => {
  try {
    const { productId, qty } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx === -1) return res.status(404).json({ message: 'Item not found' });
    if (qty <= 0) cart.items.splice(idx, 1);
    else cart.items[idx].qty = Number(qty);
    cart.total = cart.items.reduce((acc, it) => acc + it.qty * it.price, 0);
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], total: 0 });
    res.json({ message: 'Cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
