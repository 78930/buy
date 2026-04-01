# Textile Commerce Live-Ready (India)

A full-stack starter for a textile e-commerce website with:

- customer storefront
- category-wise products
- WhatsApp inquiry button
- guest checkout
- COD checkout
- Razorpay checkout (UPI / cards / wallets / netbanking after account activation)
- admin login + product / stock management
- offers / featured collections
- order tracking page
- backend API + MongoDB

## Stack

- **Client:** React + Vite
- **Server:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Payments:** Razorpay
- **Shipping:** local order tracking ready; Shiprocket integration scaffold included

## Project structure

```text
textile-ecommerce-live/
  client/
  server/
```

## 1) Server setup

Create `server/.env` from `server/.env.example`.

```bash
cd server
npm install
npm run dev
```

## 2) Client setup

Create `client/.env` from `client/.env.example`.

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173`
Server runs on `http://localhost:5000`

## Default admin

Set these in `server/.env`:

```env
ADMIN_EMAIL=admin@yourshop.com
ADMIN_PASSWORD=ChangeThis123
```

## Live payments

1. Create Razorpay account and complete business/KYC setup.
2. Put live keys in:
   - `server/.env`
   - `client/.env`
3. Add webhook URL in Razorpay dashboard:
   - `https://your-domain.com/api/webhooks/razorpay`
4. Use the same `RAZORPAY_WEBHOOK_SECRET` in the dashboard and `server/.env`.

## Shipping / tracking

This starter includes:

- order tracking page by order number
- order status timeline from your own database
- `server/src/services/shiprocket.js` scaffold for courier sync

To make courier tracking live:

1. Create Shiprocket API user from your Shiprocket panel.
2. Add credentials in `server/.env`.
3. Complete the `createShipmentInShiprocket()` and `fetchShipmentTracking()` methods with the exact endpoints from your Shiprocket account docs.

## Important

- This project is **live-ready**, not magically live by itself.
- You still need:
  - your domain
  - hosting / deployment
  - MongoDB Atlas or live MongoDB server
  - Razorpay live keys
  - shipping partner account

## Suggested deployment

- **Client:** Vercel / Netlify
- **Server:** Render / Railway / VPS
- **DB:** MongoDB Atlas

## Main features

### Customer
- browse collections
- filter by category
- view product details
- add to cart
- guest checkout
- choose COD or Razorpay
- track order
- WhatsApp button

### Admin
- login
- add product
- update product
- change stock
- update offer / featured flag
- update order status manually

## Notes

- Sample products are auto-seeded on first server start if the database is empty.
- Image upload is kept simple using URL fields to keep setup light.


## Common local fix
If products or admin login do not load on `http://localhost:5174`, make sure the server `.env` includes:

```
CLIENT_URL=http://localhost:5173,http://localhost:5174
```

Then restart the server.
