import express from 'express';
import * as shippingController from '../Controller/ShippingController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/:id', protect, shippingController.getShipping);
router.put('/:id', protect, admin, shippingController.updateShipping);

export default router;
