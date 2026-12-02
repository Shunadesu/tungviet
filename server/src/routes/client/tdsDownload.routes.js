import express from 'express';
import { recordTdsDownload } from '../../controllers/client/tdsDownload.controller.js';

const router = express.Router();

/**
 * @openapi
 * /api/client/tds-downloads:
 *   post:
 *     tags: [Client]
 *     summary: Ghi nhận lượt tải TDS (không cần đăng nhập)
 *     description: >
 *       Khách nhập thông tin liên hệ trước khi tải TDS.
 *       Thông tin này được lưu kèm bản ghi lượt tải để đội ngũ tư vấn liên hệ.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, name, email, phone]
 *             properties:
 *               productId: { type: string }
 *               name: { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *               company: { type: string }
 *     responses:
 *       201: { description: Đã ghi nhận, trả về tdsUrl }
 *       400: { description: Thiếu hoặc sai định dạng thông tin liên hệ }
 *       404: { description: Sản phẩm không có TDS }
 */
router.post('/', recordTdsDownload);

export default router;
