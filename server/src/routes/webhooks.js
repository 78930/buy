
import express from 'express';
import Order from '../models/Order.js';
import { verifyWebhookSignature } from '../services/razorpay.js';

const router = express.Router();

router.post('/razorpay', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.body;

    const valid = verifyWebhookSignature(rawBody, signature);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    const entity = event.payload?.payment?.entity;

    if (event.event === 'payment.captured' && entity?.order_id) {
      const order = await Order.findOne({ gatewayOrderId: entity.order_id });
      if (order && order.paymentStatus !== 'Paid') {
        order.paymentStatus = 'Paid';
        order.statusHistory.push({ status: order.fulfillmentStatus, at: new Date(), note: 'Webhook payment captured' });
        await order.save();
      }
    }

    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Webhook failed' });
  }
});

export default router;
