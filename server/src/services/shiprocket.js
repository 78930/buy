
import axios from 'axios';

let cachedToken = '';
let tokenExpiry = 0;

async function getShiprocketToken() {
  if (!process.env.SHIPROCKET_EMAIL || !process.env.SHIPROCKET_PASSWORD) {
    return null;
  }

  const now = Date.now();
  if (cachedToken && now < tokenExpiry) return cachedToken;

  const response = await axios.post('https://apiv2.shiprocket.in/v1/external/auth/login', {
    email: process.env.SHIPROCKET_EMAIL,
    password: process.env.SHIPROCKET_PASSWORD
  });

  cachedToken = response.data?.token;
  tokenExpiry = now + (1000 * 60 * 60 * 8);
  return cachedToken;
}

export async function checkServiceabilityByPincode(pincode) {
  if (!pincode) return { serviceable: false, message: 'Pincode missing' };

  if (!process.env.SHIPROCKET_EMAIL || !process.env.SHIPROCKET_PASSWORD) {
    return {
      serviceable: true,
      message: 'Pincode format accepted. Add Shiprocket credentials to verify live courier serviceability.'
    };
  }

  try {
    const token = await getShiprocketToken();

    // NOTE:
    // Replace this placeholder with the exact serviceability endpoint from your Shiprocket docs/account.
    // This starter intentionally keeps the integration point isolated in one file.
    await token;

    return {
      serviceable: true,
      message: 'Shiprocket credentials are connected. Complete the exact serviceability endpoint in shiprocket.js for courier-level verification.'
    };
  } catch (error) {
    return {
      serviceable: false,
      message: error.response?.data?.message || 'Shiprocket verification failed'
    };
  }
}

export async function createShipmentInShiprocket(order) {
  if (!process.env.SHIPROCKET_EMAIL || !process.env.SHIPROCKET_PASSWORD) {
    return { synced: false, message: 'Shiprocket credentials not configured' };
  }

  try {
    const token = await getShiprocketToken();
    await token;

    // NOTE:
    // Implement the exact order creation / AWB / pickup flow here as per your Shiprocket API docs.
    return {
      synced: false,
      message: 'Shiprocket connected. Complete shipment creation endpoints in shiprocket.js',
      orderNumber: order.orderNumber
    };
  } catch (error) {
    return {
      synced: false,
      message: error.response?.data?.message || 'Could not sync shipment'
    };
  }
}

export async function fetchShipmentTracking(order) {
  if (!process.env.SHIPROCKET_EMAIL || !process.env.SHIPROCKET_PASSWORD) {
    return {
      success: true,
      source: 'local',
      orderNumber: order.orderNumber,
      fulfillmentStatus: order.fulfillmentStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      awb: order.awb,
      statusHistory: order.statusHistory
    };
  }

  try {
    const token = await getShiprocketToken();
    await token;

    // NOTE:
    // Implement the exact tracking endpoint here once AWB sync is enabled.
    return {
      success: true,
      source: 'local',
      orderNumber: order.orderNumber,
      fulfillmentStatus: order.fulfillmentStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      awb: order.awb,
      statusHistory: order.statusHistory
    };
  } catch {
    return {
      success: true,
      source: 'local-fallback',
      orderNumber: order.orderNumber,
      fulfillmentStatus: order.fulfillmentStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      awb: order.awb,
      statusHistory: order.statusHistory
    };
  }
}
