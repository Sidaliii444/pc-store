import express from 'express';
import {
  createOrder, getOrderById, updateOrderToPaid,
  updateOrderShippingStatus, getUserOrders, getOrders,
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/').post(protect, createOrder).get(protect, admin, getOrders);
router.get('/myorders', protect, getUserOrders);
router.route('/:id').get(protect, getOrderById);
router.put('/:id/pay', protect, updateOrderToPaid);
router.put('/:id/shipping', protect, admin, updateOrderShippingStatus);

export default router;
