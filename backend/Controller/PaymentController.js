import razorpay from '../utils/razorpay.js';
import Order from '../model/OrderModel.js';
import crypto from 'crypto';

export const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const options = {
      amount: Math.round(order.total * 100), // in paise
      currency: 'INR',
      receipt: `order_rcpt_${order._id}`,
      payment_capture: 1,
    };
    const rzpOrder = await razorpay.orders.create(options);
    order.payment.razorpayOrderId = rzpOrder.id;
    await order.save();
    res.json({ rzpOrder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
    const digest = hmac.digest('hex');
    if (digest !== razorpay_signature) return res.status(400).json({ message: 'Invalid signature' });
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.payment.razorpayPaymentId = razorpay_payment_id;
    order.payment.razorpaySignature = razorpay_signature;
    order.status = 'paid';
    await order.save();
    res.json({ message: 'Payment verified', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
