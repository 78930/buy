
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDb } from './config/db.js';
import productRoutes from './routes/products.js';
import adminRoutes from './routes/admin.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import webhookRoutes from './routes/webhooks.js';
import shippingRoutes from './routes/shipping.js';
import { seedProductsIfEmpty } from './utils/seed.js';

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174').split(',').map((value) => value.trim()).filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
}));

app.use('/api/webhooks/razorpay', express.raw({ type: 'application/json' }));
app.use(express.json());

app.get('/', (_req, res) => {
  res.send('Textile ecommerce backend is running');
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'textile-ecommerce-server', allowedOrigins });
});

app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/shipping', shippingRoutes);

const port = process.env.PORT || 5000;

async function start() {
  await connectDb();
  await seedProductsIfEmpty();
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Server start failed:', error);
  process.exit(1);
});
