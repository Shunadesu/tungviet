import express from 'express';
import { adminAuth } from '../../middlewares/auth.js';
import { listTdsDownloads, getTdsDownloadDetail } from '../../controllers/admin/tdsDownload.controller.js';

const router = express.Router();

/**
 * @openapi
 * /api/admin/tds-downloads:
 *   get:
 *     tags: [Admin - TDS Downloads]
 *     summary: Danh sách lượt tải TDS kèm thông tin liên hệ
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.get('/', adminAuth, listTdsDownloads);

/**
 * @openapi
 * /api/admin/tds-downloads/{id}:
 *   get:
 *     tags: [Admin - TDS Downloads]
 *     summary: Chi tiết một lượt tải TDS
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *       404: { description: Không tìm thấy }
 */
router.get('/:id', adminAuth, getTdsDownloadDetail);

export default router;
