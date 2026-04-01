
import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { getRazorpayClient, verifyCheckoutSignature } from '../services/razorpay.js';
import { calculateSubtotal, generateOrderNumber } from '../utils/order.js';
import { createShipmentInShiprocket } from '../services/shiprocket.js';

const router = express.Router();

async function reduceStock(items = []) {
  for (const item of items) {
    const product = await Product.findById(item._id || item.productId);
    if (!product) continue;
    product.stock = Math.max(0, product.stock - Number(item.qty || 0));
    await product.save();
  }
}

router.post('/razorpay/order', async (req, res) => {
  try {
    const { customer, items = [], shippingCharge = 0 } = req.body;
    const subtotal = calculateSubtotal(items);
    const total = subtotal + Number(shippingCharge || 0);

    const razorpay = getRazorpayClient();
    const receipt = `rcpt_${Date.now()}`;
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt,
      notes: {
        customer_name: customer?.name || '',
        pincode: customer?.pincode || ''
      }
    });

    res.json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create payment order' });
  }
});

router.post('/razorpay/verify', async (req, res) => {
  try {
    const {
      customer,
      items = [],
      shippingCharge = 0,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    const ok = verifyCheckoutSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!ok) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    const subtotal = calculateSubtotal(items);
    const total = subtotal + Number(shippingCharge || 0);

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer,
      items: items.map((item) => ({
        productId: item._id,
        name: item.name,
        slug: item.slug,
        category: item.category,
        price: item.price,
        qty: item.qty
      })),
      subtotal,
      shippingCharge,
      total,
      paymentMethod: 'razorpay',
      paymentStatus: 'Paid',
      fulfillmentStatus: 'Confirmed',
      gatewayOrderId: razorpay_order_id,
      gatewayPaymentId: razorpay_payment_id,
      statusHistory: [
        { status: 'Pending', at: new Date(), note: 'Order created' },
        { status: 'Confirmed', at: new Date(), note: 'Payment verified successfully' }
      ]
    });

    await reduceStock(items);
    await createShipmentInShiprocket(order);

    res.status(201).json({ success: true, orderNumber: order.orderNumber });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Payment verification failed' });
  }
});

export default router;
