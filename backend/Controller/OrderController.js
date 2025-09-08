import Order from '../model/OrderModel.js';
import Cart from '../model/CartModel.js';
import Shipping from '../model/ShippingModel.js';

export const createOrderFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart empty' });
    const { address, shippingPrice = 0, tax = 0, paymentMethod = 'razorpay' } = req.body;
    const subtotal = cart.total;
    const total = subtotal + Number(shippingPrice) + Number(tax);
    const order = await Order.create({
      user: req.user._id,
      items: cart.items.map(i => ({ product: i.product._id, qty: i.qty, price: i.price })),
      subtotal,
      shippingPrice,
      tax,
      total,
      status: paymentMethod === 'cod' ? 'processing' : 'pending',
      payment: { method: paymentMethod },
      address,
    });
    const ship = await Shipping.create({ order: order._id, status: 'pending' });
    order.shipping = ship._id;
    await order.save();
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], total: 0 });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product').populate('shipping');
    if (!order) return res.status(404).json({ message: 'Not found' });
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') filter.user = req.user._id;
    const orders = await Order.find(filter).populate('items.product').populate('shipping');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
