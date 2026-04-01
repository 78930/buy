
import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  slug: String,
  category: String,
  price: Number,
  qty: Number
}, { _id: false });

const customerSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: String,
  addressLine1: String,
  addressLine2: String,
  city: String,
  state: String,
  pincode: String
}, { _id: false });

const statusHistorySchema = new mongoose.Schema({
  status: String,
  at: { type: Date, default: Date.now },
  note: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, index: true },
  customer: customerSchema,
  items: [itemSchema],
  subtotal: Number,
  shippingCharge: Number,
  total: Number,
  paymentMethod: { type: String, enum: ['cod', 'razorpay'], required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  fulfillmentStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  gatewayOrderId: String,
  gatewayPaymentId: String,
  shipmentProvider: { type: String, default: '' },
  awb: { type: String, default: '' },
  trackingUrl: { type: String, default: '' },
  statusHistory: [statusHistorySchema]
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
