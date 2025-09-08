import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        qty: Number,
        price: Number,
      },
    ],
    subtotal: Number,
    shippingPrice: Number,
    tax: Number,
    total: Number,
    status: {
      type: String,
      enum: ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled', 'refunded'],
      default: 'pending',
    },
    payment: {
      method: String,
      razorpayOrderId: String,
      razorpayPaymentId: String,
      razorpaySignature: String,
    },
    shipping: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipping' },
    address: Object,
  },
  { timestamps: true }
);

export default mongoose.model('Order', OrderSchema);
