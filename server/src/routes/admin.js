
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function getPasswordHash() {
  const plain = process.env.ADMIN_PASSWORD || 'ChangeThis123';
  return bcrypt.hashSync(plain, 10);
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const validEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();

  if ((email || '').toLowerCase() !== validEmail) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const passwordOk = await bcrypt.compare(password || '', getPasswordHash());
  if (!passwordOk) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ role: 'admin', email: validEmail }, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.json({ token });
});

router.get('/products', requireAdmin, async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

router.post('/products', requireAdmin, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/products/:id', requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/products/:id', requireAdmin, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ success: true, message: 'Product deleted' });
});

router.get('/orders', requireAdmin, async (_req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

router.patch('/orders/:id', requireAdmin, async (req, res) => {
  const { fulfillmentStatus, awb, trackingUrl } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (fulfillmentStatus && order.fulfillmentStatus !== fulfillmentStatus) {
    order.fulfillmentStatus = fulfillmentStatus;
    order.statusHistory.push({ status: fulfillmentStatus, at: new Date(), note: 'Admin update' });
  }

  if (awb !== undefined) order.awb = awb;
  if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;

  await order.save();
  res.json(order);
});

export default router;
