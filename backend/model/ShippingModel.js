import mongoose from 'mongoose';

const ShippingSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    carrier: String,
    trackingNumber: String,
    status: {
      type: String,
      enum: ['pending', 'shipped', 'in_transit', 'delivered', 'returned'],
      default: 'pending',
    },
    estimatedDelivery: Date,
    history: [
      {
        status: String,
        note: String,
        date: Date,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Shipping', ShippingSchema);
