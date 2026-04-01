
import express from 'express';
import { checkServiceabilityByPincode } from '../services/shiprocket.js';

const router = express.Router();

router.get('/serviceability', async (req, res) => {
  const pincode = req.query.pincode;
  const result = await checkServiceabilityByPincode(pincode);
  res.json(result);
});

export default router;
