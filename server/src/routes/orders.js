
import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { calculateSubtotal, generateOrderNumber } from '../utils/order.js';
import { createShipmentInShiprocket, fetchShipmentTracking } from '../services/shiprocket.js';

const router = express.Router();

async function reduceStock(items = []) {
  for (const item of items) {
    const product = await Product.findById(item._id || item.productId);
    if (!product) continue;
    product.stock = Math.max(0, product.stock - Number(item.qty || 0));
    await product.save();
  }
}

router.post('/cod', async (req, res) => {
  try {
    const { customer, items = [], shippingCharge = 0 } = req.body;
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
      paymentMethod: 'cod',
      paymentStatus: 'Pending',
      fulfillmentStatus: 'Confirmed',
      statusHistory: [
        { status: 'Pending', at: new Date(), note: 'Order created' },
        { status: 'Confirmed', at: new Date(), note: 'COD order confirmed' }
      ]
    });

    await reduceStock(items);
    await createShipmentInShiprocket(order);

    res.status(201).json({ success: true, orderNumber: order.orderNumber });
  } catch (error) {
    res.status(400).json({ message: error.message || 'COD order failed' });
  }
});

router.get('/track/:orderNumber', async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber });
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const tracking = await fetchShipmentTracking(order);
  res.json(tracking);
});

export default router;
