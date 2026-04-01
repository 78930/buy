
import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'Textile Store';
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999';
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

const categories = ['All', 'Sarees', 'Dress Materials', 'Fabrics', 'Cotton', 'Silk', 'Linen', 'Kids Wear', 'Men’s Wear', 'Seasonal'];

function currency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function useLocalCart() {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('textile_cart') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('textile_cart', JSON.stringify(cart));
  }, [cart]);

  const count = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);

  function addToCart(product) {
    setCart((prev) => {
      const found = prev.find((x) => x._id === product._id);
      if (found) {
        return prev.map((x) => x._id === product._id ? { ...x, qty: x.qty + 1 } : x);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function updateQty(id, qty) {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map((x) => x._id === id ? { ...x, qty } : x));
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((x) => x._id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  return { cart, setCart, addToCart, updateQty, removeFromCart, clearCart, count, total };
}

function Layout({ children, cartCount }) {
  const location = useLocation();
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi, I want to know more about products from ${STORE_NAME}.`)}`;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container nav">
          <Link to="/" className="brand">{STORE_NAME}</Link>
          <nav className="menu">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/shop">Shop</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/track">Track</NavLink>
            <NavLink to="/admin">Admin</NavLink>
            <NavLink to="/cart" className="cart-pill">Cart ({cartCount})</NavLink>
          </nav>
        </div>
      </header>
      {location.pathname === '/' && (
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">Modern textile e-commerce</p>
              <h1>Sell sarees, fabrics, cotton, silk, linen and more online.</h1>
              <p className="hero-copy">
                Mobile-first browsing, category-wise collections, guest checkout, COD, UPI and secure online payments.
              </p>
              <div className="hero-actions">
                <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">WhatsApp Inquiry</a>
              </div>
            </div>
            <div className="hero-card">
              <div className="hero-badge">Offers live</div>
              <h3>Featured collections</h3>
              <p>Festive sarees, premium silk, breathable linen, school-season kids wear and men’s ethnic fabrics.</p>
            </div>
          </div>
        </section>
      )}
      <main>{children}</main>
      <a href={whatsappUrl} target="_blank" rel="noreferrer" className="floating-whatsapp">WhatsApp</a>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <h4>{STORE_NAME}</h4>
            <p>Shipping across India • Guest checkout • Secure online payments</p>
          </div>
          <div>
            <h4>Pages</h4>
            <p>Home • Shop • Cart • Checkout • Order Tracking • About • Contact</p>
          </div>
          <div>
            <h4>Policies</h4>
            <p>Privacy • Returns • Shipping • Refunds</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  const cartApi = useLocalCart();

  return (
    <Layout cartCount={cartApi.count}>
      <Routes>
        <Route path="/" element={<Home addToCart={cartApi.addToCart} />} />
        <Route path="/shop" element={<Shop addToCart={cartApi.addToCart} />} />
        <Route path="/product/:slug" element={<ProductPage addToCart={cartApi.addToCart} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/cart" element={<CartPage {...cartApi} />} />
        <Route path="/checkout" element={<CheckoutPage {...cartApi} />} />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/thank-you/:orderNumber" element={<ThankYouPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Layout>
  );
}

function Home({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/api/products?featured=true`).then((r) => r.json()).then(setProducts).catch(() => setProducts([]));
  }, []);

  function submitSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set('q', heroSearch.trim());
    navigate(`/shop${params.toString() ? `?${params.toString()}` : ''}`);
  }

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Shop by category</h2>
            <Link to="/shop">View all collections</Link>
          </div>
          <form className="hero-search" onSubmit={submitSearch}>
            <input
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search sarees, cotton, silk, linen, kids wear..."
            />
            <button className="btn btn-primary">Search</button>
          </form>
          <div className="chip-grid">
            {categories.slice(1).map((cat) => <Link key={cat} to={`/shop?category=${encodeURIComponent(cat)}`} className="chip">{cat}</Link>)}
          </div>
        </div>
      </section>

      <section className="section soft">
        <div className="container">
          <div className="section-head">
            <h2>Featured collections</h2>
            <span className="muted">Curated picks with active offers</span>
          </div>
          <ProductGrid products={products} addToCart={addToCart} />
        </div>
      </section>

      <section className="section">
        <div className="container info-grid">
          <div className="info-card"><h3>UPI, cards, wallets, COD</h3><p>Support both prepaid and cash on delivery flows.</p></div>
          <div className="info-card"><h3>Pan-India shipping</h3><p>Ready for courier integration and order tracking.</p></div>
          <div className="info-card"><h3>Admin stock control</h3><p>Add products, update prices, offers and stock levels.</p></div>
        </div>
      </section>
    </>
  );
}

function Shop({ addToCart }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const defaultCategory = params.get('category') || 'All';
  const defaultSearch = params.get('q') || '';
  const [selected, setSelected] = useState(defaultCategory);
  const [search, setSearch] = useState(defaultSearch);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelected(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    setSearch(defaultSearch);
  }, [defaultSearch]);

  useEffect(() => {
    const url = new URL(`${API_URL}/api/products`);
    if (selected !== 'All') url.searchParams.set('category', selected);
    if (search.trim()) url.searchParams.set('q', search.trim());

    setLoading(true);
    setError('');
    fetch(url)
      .then(async (r) => {
        if (!r.ok) throw new Error('Could not load products');
        return r.json();
      })
      .then(setProducts)
      .catch((err) => {
        setProducts([]);
        setError(err.message || 'Could not load products');
      })
      .finally(() => setLoading(false));
  }, [selected, search]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>Shop / Collections</h2>
          <div className="filters-bar">
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              {categories.map((cat) => <option key={cat}>{cat}</option>)}
            </select>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or fabric" />
          </div>
        </div>
        {error ? <div className="empty-card">{error}</div> : null}
        {loading ? <div className="empty-card">Loading products...</div> : <ProductGrid products={products} addToCart={addToCart} />}
      </div>
    </section>
  );
}

function ProductGrid({ products, addToCart }) {
  if (!products.length) return <div className="empty-card">No products found.</div>;

  return (
    <div className="product-grid">
      {products.map((product) => (
        <article key={product._id} className="product-card">
          <img src={product.images?.[0] || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&q=80'} alt={product.name} />
          <div className="product-body">
            <div className="card-row">
              <span className="tag">{product.category}</span>
              {product.offerText ? <span className="offer">{product.offerText}</span> : null}
            </div>
            <Link to={`/product/${product.slug}`} className="product-title">{product.name}</Link>
            <p className="muted">{product.fabric || 'Premium textile'} • Stock: {product.stock}</p>
            <div className="price-row">
              <strong>{currency(product.price)}</strong>
              {product.compareAtPrice ? <span className="strike">{currency(product.compareAtPrice)}</span> : null}
            </div>
            <div className="card-actions">
              <button className="btn btn-primary" onClick={() => addToCart(product)} disabled={product.stock < 1}>Add to cart</button>
              <Link to={`/product/${product.slug}`} className="btn btn-secondary">View</Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function ProductPage({ addToCart }) {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/products/${slug}`).then((r) => r.json()).then(setProduct).catch(() => setProduct(null));
  }, [slug]);

  if (!product) return <section className="section"><div className="container"><div className="empty-card">Loading product...</div></div></section>;

  return (
    <section className="section">
      <div className="container detail-grid">
        <img className="detail-image" src={product.images?.[0] || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&q=80'} alt={product.name} />
        <div className="detail-panel">
          <span className="tag">{product.category}</span>
          <h2>{product.name}</h2>
          <p className="muted">{product.description}</p>
          <div className="price-row">
            <strong>{currency(product.price)}</strong>
            {product.compareAtPrice ? <span className="strike">{currency(product.compareAtPrice)}</span> : null}
          </div>
          <p><strong>Fabric:</strong> {product.fabric || '—'}</p>
          <p><strong>Available sizes:</strong> {(product.sizes || []).join(', ') || 'Free size / standard'}</p>
          <p><strong>Stock:</strong> {product.stock}</p>
          <div className="card-actions">
            <button className="btn btn-primary" onClick={() => addToCart(product)} disabled={product.stock < 1}>Add to cart</button>
            <a className="btn btn-secondary" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi, I want to know about ${product.name}`)}`} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
          </div>
          <div className="review-box">
            <h4>Reviews</h4>
            {(product.reviews || []).length ? product.reviews.map((review, i) => (
              <p key={i}><strong>{review.name}:</strong> {review.comment}</p>
            )) : <p className="muted">No reviews yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function CartPage({ cart, updateQty, removeFromCart, total }) {
  const navigate = useNavigate();

  return (
    <section className="section">
      <div className="container">
        <div className="section-head"><h2>Your cart</h2></div>
        {!cart.length ? <div className="empty-card">Your cart is empty.</div> : (
          <div className="cart-layout">
            <div className="stack">
              {cart.map((item) => (
                <div key={item._id} className="line-card">
                  <div>
                    <h4>{item.name}</h4>
                    <p className="muted">{item.category} • {currency(item.price)}</p>
                  </div>
                  <div className="qty-box">
                    <button onClick={() => updateQty(item._id, item.qty - 1)}>-</button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item._id, item.qty + 1)}>+</button>
                  </div>
                  <strong>{currency(item.qty * item.price)}</strong>
                  <button className="link-btn" onClick={() => removeFromCart(item._id)}>Remove</button>
                </div>
              ))}
            </div>
            <aside className="summary-card">
              <h3>Order summary</h3>
              <div className="summary-row"><span>Subtotal</span><strong>{currency(total)}</strong></div>
              <div className="summary-row"><span>Shipping</span><strong>{total > 999 ? 'Free' : currency(99)}</strong></div>
              <div className="summary-row total"><span>Total</span><strong>{currency(total > 999 ? total : total + 99)}</strong></div>
              <button className="btn btn-primary full" onClick={() => navigate('/checkout')}>Proceed to checkout</button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}

function CheckoutPage({ cart, total, clearCart }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'razorpay'
  });
  const [loading, setLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState('');

  const shippingCharge = total > 999 ? 0 : 99;
  const grandTotal = total + shippingCharge;

  async function checkPincode() {
    if (!form.pincode) return;
    setPincodeResult('Checking...');
    try {
      const res = await fetch(`${API_URL}/api/shipping/serviceability?pincode=${form.pincode}`);
      const data = await res.json();
      setPincodeResult(data.message || (data.serviceable ? 'Serviceable location' : 'Not serviceable yet'));
    } catch {
      setPincodeResult('Could not verify pincode right now.');
    }
  }

  async function placeCodOrder() {
    const response = await fetch(`${API_URL}/api/orders/cod`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer: form, items: cart, shippingCharge })
    });
    if (!response.ok) throw new Error('COD order failed');
    return response.json();
  }

  async function startRazorpayPayment() {
    const response = await fetch(`${API_URL}/api/payments/razorpay/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer: form, items: cart, shippingCharge })
    });
    if (!response.ok) throw new Error('Could not create payment order');
    const data = await response.json();

    return new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        order_id: data.razorpayOrderId,
        name: STORE_NAME,
        description: 'Textile order payment',
        handler: async function (resp) {
          try {
            const verify = await fetch(`${API_URL}/api/payments/razorpay/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customer: form,
                items: cart,
                shippingCharge,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature
              })
            });

            if (!verify.ok) throw new Error('Payment verification failed');
            const verified = await verify.json();
            resolve(verified);
          } catch (error) {
            reject(error);
          }
        },
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone
        },
        notes: {
          pincode: form.pincode
        },
        theme: { color: '#111111' }
      });

      rzp.on('payment.failed', function () {
        reject(new Error('Payment failed'));
      });

      rzp.open();
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!cart.length) {
      alert('Your cart is empty.');
      return;
    }

    setLoading(true);
    try {
      let result;
      if (form.paymentMethod === 'cod') {
        result = await placeCodOrder();
      } else {
        result = await startRazorpayPayment();
      }

      clearCart();
      navigate(`/thank-you/${result.orderNumber}`);
    } catch (error) {
      alert(error.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-head"><h2>Checkout</h2></div>
        <form className="checkout-grid" onSubmit={handleSubmit}>
          <div className="panel">
            <h3>Customer details</h3>
            <div className="grid-2">
              <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
              <input required placeholder="Address line 1" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} />
              <input placeholder="Address line 2" value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} />
              <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
            <div className="inline-actions">
              <button type="button" className="btn btn-secondary" onClick={checkPincode}>Check pincode serviceability</button>
              <span className="muted">{pincodeResult}</span>
            </div>

            <h3>Payment method</h3>
            <div className="radio-list">
              <label><input type="radio" checked={form.paymentMethod === 'razorpay'} onChange={() => setForm({ ...form, paymentMethod: 'razorpay' })} /> UPI / card / wallet</label>
              <label><input type="radio" checked={form.paymentMethod === 'cod'} onChange={() => setForm({ ...form, paymentMethod: 'cod' })} /> Cash on delivery</label>
            </div>
          </div>

          <aside className="summary-card">
            <h3>Order summary</h3>
            {cart.map((item) => <div key={item._id} className="summary-row"><span>{item.name} × {item.qty}</span><strong>{currency(item.qty * item.price)}</strong></div>)}
            <div className="summary-row"><span>Subtotal</span><strong>{currency(total)}</strong></div>
            <div className="summary-row"><span>Shipping</span><strong>{shippingCharge ? currency(shippingCharge) : 'Free'}</strong></div>
            <div className="summary-row total"><span>Total</span><strong>{currency(grandTotal)}</strong></div>
            <button className="btn btn-primary full" disabled={loading}>{loading ? 'Processing...' : 'Place order'}</button>
          </aside>
        </form>
      </div>
    </section>
  );
}

function TrackPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [result, setResult] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setResult(null);
    const res = await fetch(`${API_URL}/api/orders/track/${orderNumber}`);
    const data = await res.json();
    setResult(data);
  }

  return (
    <section className="section">
      <div className="container narrow">
        <div className="section-head"><h2>Order tracking</h2></div>
        <form className="track-box" onSubmit={submit}>
          <input placeholder="Enter order number" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value.toUpperCase())} />
          <button className="btn btn-primary">Track</button>
        </form>
        {result ? (
          result.success === false ? (
            <div className="empty-card">{result.message}</div>
          ) : (
            <div className="panel">
              <h3>Order {result.orderNumber}</h3>
              <p><strong>Status:</strong> {result.fulfillmentStatus}</p>
              <p><strong>Payment:</strong> {result.paymentStatus} ({result.paymentMethod})</p>
              {result.awb ? <p><strong>AWB:</strong> {result.awb}</p> : null}
              <div className="timeline">
                {(result.statusHistory || []).map((item, index) => (
                  <div key={index} className="timeline-item">
                    <strong>{item.status}</strong>
                    <span>{new Date(item.at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : null}
      </div>
    </section>
  );
}

function ThankYouPage() {
  const { orderNumber } = useParams();
  return (
    <section className="section">
      <div className="container narrow">
        <div className="panel center">
          <h2>Thank you for your order</h2>
          <p>Your order number is <strong>{orderNumber}</strong>.</p>
          <p>Use the tracking page to check the latest status.</p>
          <div className="hero-actions center">
            <Link to="/track" className="btn btn-primary">Track order</Link>
            <Link to="/shop" className="btn btn-secondary">Continue shopping</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutPage() {
  return (
    <section className="section">
      <div className="container narrow">
        <div className="panel stack-lg">
          <div>
            <h2>About us</h2>
            <p>We bring together sarees, dress materials, fabrics, cotton, silk, linen, kids wear, men’s wear and seasonal collections in one mobile-friendly online store.</p>
          </div>
          <div className="info-grid compact">
            <div className="info-card"><h3>Our focus</h3><p>Quality fabrics, fair pricing and easy ordering for customers across India.</p></div>
            <div className="info-card"><h3>Who we serve</h3><p>Retail shoppers, festive buyers, family shoppers, resellers and boutique customers.</p></div>
            <div className="info-card"><h3>What makes us different</h3><p>Fast WhatsApp support, category-wise browsing, clear product details and delivery tracking.</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactPage() {
  return (
    <section className="section">
      <div className="container narrow">
        <div className="panel">
          <h2>Contact / WhatsApp</h2>
          <p>For bulk, reseller or custom order inquiries, connect directly on WhatsApp.</p>
          <a className="btn btn-primary" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">Open WhatsApp chat</a>
        </div>
      </div>
    </section>
  );
}

function AdminPage() {
  const [token, setToken] = useState(localStorage.getItem('textile_admin_token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [editingProductId, setEditingProductId] = useState('');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'Sarees',
    price: '',
    compareAtPrice: '',
    stock: '',
    fabric: '',
    imageUrl: '',
    description: '',
    offerText: '',
    featured: false
  });

  const stats = useMemo(() => ({
    productCount: products.length,
    lowStockCount: products.filter((product) => Number(product.stock) <= 5).length,
    orderCount: orders.length,
    pendingOrders: orders.filter((order) => ['Pending', 'Confirmed', 'Packed'].includes(order.fulfillmentStatus)).length
  }), [products, orders]);

  async function loadAdminData(currentToken = token) {
    const headers = { Authorization: `Bearer ${currentToken}` };
    const [productsRes, ordersRes] = await Promise.all([
      fetch(`${API_URL}/api/admin/products`, { headers }),
      fetch(`${API_URL}/api/admin/orders`, { headers })
    ]);

    if (productsRes.status === 401 || ordersRes.status === 401) {
      localStorage.removeItem('textile_admin_token');
      setToken('');
      throw new Error('Admin session expired. Please login again.');
    }

    const productsData = await productsRes.json();
    const ordersData = await ordersRes.json();
    setProducts(Array.isArray(productsData) ? productsData : []);
    setOrders(Array.isArray(ordersData) ? ordersData : []);
  }

  useEffect(() => {
    if (token) loadAdminData(token).catch((error) => setMessage(error.message || 'Admin data failed to load'));
  }, [token]);

  function resetForm() {
    setEditingProductId('');
    setForm({
      name: '',
      slug: '',
      category: 'Sarees',
      price: '',
      compareAtPrice: '',
      stock: '',
      fabric: '',
      imageUrl: '',
      description: '',
      offerText: '',
      featured: false
    });
  }

  function startEdit(product) {
    setEditingProductId(product._id);
    setForm({
      name: product.name || '',
      slug: product.slug || '',
      category: product.category || 'Sarees',
      price: product.price || '',
      compareAtPrice: product.compareAtPrice || '',
      stock: product.stock || 0,
      fabric: product.fabric || '',
      imageUrl: product.images?.[0] || '',
      description: product.description || '',
      offerText: product.offerText || '',
      featured: Boolean(product.featured)
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function login(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message || 'Login failed');
      return;
    }
    localStorage.setItem('textile_admin_token', data.token);
    setToken(data.token);
    setMessage('Logged in successfully');
  }

  async function saveProduct(e) {
    e.preventDefault();
    const endpoint = editingProductId ? `${API_URL}/api/admin/products/${editingProductId}` : `${API_URL}/api/admin/products`;
    const method = editingProductId ? 'PATCH' : 'POST';
    const res = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: form.name,
        slug: form.slug,
        category: form.category,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
        stock: Number(form.stock),
        fabric: form.fabric,
        images: form.imageUrl ? [form.imageUrl] : [],
        description: form.description,
        offerText: form.offerText,
        featured: form.featured
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message || 'Save failed');
      return;
    }
    setMessage(editingProductId ? 'Product updated' : 'Product saved');
    resetForm();
    loadAdminData(token);
  }

  async function deleteProduct(productId) {
    const ok = window.confirm('Delete this product?');
    if (!ok) return;

    const res = await fetch(`${API_URL}/api/admin/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message || 'Delete failed');
      return;
    }
    setMessage('Product deleted');
    if (editingProductId === productId) resetForm();
    loadAdminData(token);
  }

  async function updateStock(productId, stock) {
    const res = await fetch(`${API_URL}/api/admin/products/${productId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ stock: Number(stock) })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message || 'Update failed');
      return;
    }
    setMessage('Stock updated');
    loadAdminData(token);
  }

  async function updateOrderStatus(orderId, fulfillmentStatus) {
    const res = await fetch(`${API_URL}/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ fulfillmentStatus })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message || 'Order update failed');
      return;
    }
    setMessage('Order updated');
    loadAdminData(token);
  }

  if (!token) {
    return (
      <section className="section">
        <div className="container narrow">
          <form className="panel auth-panel" onSubmit={login}>
            <h2>Admin login</h2>
            <p className="muted">Use the email and password from your server <code>.env</code>.</p>
            <label className="field-label">Admin email</label>
            <input className="field-input" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <label className="field-label">Password</label>
            <div className="password-field">
              <input className="field-input" type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <button className="btn btn-primary">Login</button>
            {message ? <p className="muted">{message}</p> : null}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>Admin panel</h2>
          <div className="inline-actions">
            <button className="btn btn-secondary" onClick={resetForm}>New product</button>
            <button className="btn btn-secondary" onClick={() => {
              localStorage.removeItem('textile_admin_token');
              setToken('');
            }}>Logout</button>
          </div>
        </div>
        {message ? <div className="empty-card">{message}</div> : null}

        <div className="stats-grid">
          <div className="info-card"><h3>{stats.productCount}</h3><p>Total products</p></div>
          <div className="info-card"><h3>{stats.lowStockCount}</h3><p>Low stock items</p></div>
          <div className="info-card"><h3>{stats.orderCount}</h3><p>Total orders</p></div>
          <div className="info-card"><h3>{stats.pendingOrders}</h3><p>Pending orders</p></div>
        </div>

        <div className="admin-grid">
          <form className="panel" onSubmit={saveProduct}>
            <h3>{editingProductId ? 'Edit product' : 'Add product'}</h3>
            <div className="grid-2">
              <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {categories.slice(1).map((cat) => <option key={cat}>{cat}</option>)}
              </select>
              <input required placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <input placeholder="Compare at price" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} />
              <input required placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              <input placeholder="Fabric" value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} />
              <input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            </div>
            <textarea placeholder="Description" rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}></textarea>
            <input placeholder="Offer text" value={form.offerText} onChange={(e) => setForm({ ...form, offerText: e.target.value })} />
            <label className="checkbox"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
            <div className="inline-actions">
              <button className="btn btn-primary">{editingProductId ? 'Update product' : 'Save product'}</button>
              {editingProductId ? <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel edit</button> : null}
            </div>
          </form>

          <div className="panel">
            <h3>Products</h3>
            <div className="stack">
              {products.map((product) => (
                <div key={product._id} className="line-card line-card-products">
                  <div>
                    <strong>{product.name}</strong>
                    <p className="muted">{product.category} • {currency(product.price)}</p>
                  </div>
                  <input type="number" defaultValue={product.stock} onBlur={(e) => updateStock(product._id, e.target.value)} />
                  <button type="button" className="btn btn-secondary" onClick={() => startEdit(product)}>Edit</button>
                  <button type="button" className="btn btn-secondary danger" onClick={() => deleteProduct(product._id)}>Delete</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel">
          <h3>Orders</h3>
          <div className="stack">
            {orders.map((order) => (
              <div key={order._id} className="line-card wrap">
                <div>
                  <strong>{order.orderNumber}</strong>
                  <p className="muted">{order.customer?.name} • {currency(order.total)} • {order.paymentMethod} • {order.paymentStatus}</p>
                </div>
                <select value={order.fulfillmentStatus} onChange={(e) => updateOrderStatus(order._id, e.target.value)}>
                  <option>Pending</option>
                  <option>Confirmed</option>
                  <option>Packed</option>
                  <option>Shipped</option>
                  <option>Out for Delivery</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default App;
