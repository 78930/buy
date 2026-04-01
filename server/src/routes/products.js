
import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const { category, q, featured } = req.query;
  const query = {};

  if (category && category !== 'All') query.category = category;
  if (featured === 'true') query.featured = true;
  if (q) {
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { fabric: { $regex: q, $options: 'i' } },
      { category: { $regex: q, $options: 'i' } }
    ];
  }

  const products = await Product.find(query).sort({ createdAt: -1 });
  res.json(products);
});

router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug.toLowerCase() });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

export default router;
