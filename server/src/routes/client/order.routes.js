import express from 'express';
import { createOrder } from '../../controllers/client/order.controller.js';

const router = express.Router();

/**
 * @openapi
 * /api/client/orders:
 *   post:
 *     tags: [Client]
 *     summary: Tạo đơn hàng (cho phép guest)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId: { type: string }
 *                     quantity: { type: integer }
 *     responses:
 *       201: { description: Đặt hàng thành công }
 *       400: { description: Giỏ hàng trống / không đủ tồn kho }
 */
router.post('/', createOrder);

export default router;
