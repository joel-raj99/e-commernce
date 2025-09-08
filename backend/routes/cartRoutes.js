import express from 'express';
import * as cartController from '../Controller/CartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, cartController.getCart);
router.post('/add', protect, cartController.addToCart);
router.post('/update', protect, cartController.updateQty);
router.post('/clear', protect, cartController.clearCart);

export default router;
