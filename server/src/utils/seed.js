
import Product from '../models/Product.js';

export async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count > 0) return;

  await Product.insertMany([
    {
      name: 'Banarasi Silk Saree',
      slug: 'banarasi-silk-saree',
      category: 'Sarees',
      fabric: 'Silk',
      description: 'Elegant festive Banarasi silk saree with woven border.',
      price: 3499,
      compareAtPrice: 4299,
      stock: 15,
      images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200&q=80'],
      sizes: ['Free Size'],
      offerText: 'Festive offer',
      featured: true,
      reviews: [{ name: 'Anita', comment: 'Beautiful texture and fast delivery.' }]
    },
    {
      name: 'Printed Cotton Dress Material',
      slug: 'printed-cotton-dress-material',
      category: 'Dress Materials',
      fabric: 'Cotton',
      description: 'Breathable cotton dress material for everyday wear.',
      price: 1199,
      compareAtPrice: 1499,
      stock: 24,
      images: ['https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=1200&q=80'],
      sizes: ['2.5m', '3m'],
      offerText: 'Summer special',
      featured: true
    },
    {
      name: 'Premium Linen Fabric',
      slug: 'premium-linen-fabric',
      category: 'Linen',
      fabric: 'Linen',
      description: 'Soft premium linen fabric for custom tailoring.',
      price: 899,
      stock: 40,
      images: ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1200&q=80'],
      sizes: ['1m', '2m', '5m'],
      featured: true
    },
    {
      name: 'Pure Cotton Kurta Fabric',
      slug: 'pure-cotton-kurta-fabric',
      category: 'Men’s Wear',
      fabric: 'Cotton',
      description: 'Pure cotton fabric suitable for men’s kurtas and shirts.',
      price: 999,
      stock: 30,
      images: ['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&q=80'],
      sizes: ['1m', '2m', '3m']
    },
    {
      name: 'Kids Festive Wear Set',
      slug: 'kids-festive-wear-set',
      category: 'Kids Wear',
      fabric: 'Blended',
      description: 'Comfortable festive set for kids with soft lining.',
      price: 1499,
      stock: 18,
      images: ['https://images.unsplash.com/photo-1519238360530-6b2ed3af55c4?w=1200&q=80'],
      sizes: ['2Y', '4Y', '6Y', '8Y'],
      offerText: 'Limited stock'
    },
    {
      name: 'Raw Silk Fabric',
      slug: 'raw-silk-fabric',
      category: 'Fabrics',
      fabric: 'Silk',
      description: 'Raw silk fabric ideal for blouses and designer wear.',
      price: 1299,
      stock: 20,
      images: ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200&q=80'],
      sizes: ['1m', '2m']
    }
  ]);

  console.log('Sample products seeded');
}
