import express from 'express';
import * as orderController from '../Controller/OrderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/create', protect, orderController.createOrderFromCart);
router.get('/:id', protect, orderController.getOrder);
router.get('/', protect, orderController.listOrders);
router.put('/:id/status', protect, admin, orderController.updateOrderStatus);

export default router;
