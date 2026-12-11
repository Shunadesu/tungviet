import express from 'express';
import rateLimit from 'express-rate-limit';
import { createApplication } from '../../controllers/client/careerApplication.controller.js';
import { uploadSingleCV } from '../../middlewares/upload.js';

const router = express.Router();

// Chống spam nộp hồ sơ: 5 lượt / 10 phút / IP.
const applyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: Number(process.env.CAREER_APPLY_RATE_LIMIT_MAX) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Bạn đã gửi quá nhiều hồ sơ. Vui lòng thử lại sau ít phút.',
  },
});

/**
 * @openapi
 * /api/client/career-applications:
 *   post:
 *     tags: [Client]
 *     summary: Nộp hồ sơ ứng tuyển (multipart/form-data)
 *     description: >
 *       Ứng viên gửi thông tin liên hệ, thư giới thiệu và CV (PDF ≤ 10MB).
 *       Không cần đăng nhập.
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, email, consent, cv]
 *             properties:
 *               jobId: { type: string }
 *               name: { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *               coverLetter: { type: string }
 *               consent: { type: boolean }
 *               cv:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201: { description: Đã nhận hồ sơ }
 *       400: { description: Thiếu/sai thông tin hoặc file không hợp lệ }
 *       404: { description: Vị trí tuyển dụng không tồn tại }
 *       429: { description: Gửi quá nhiều hồ sơ }
 */
router.post('/', applyLimiter, uploadSingleCV('cv'), createApplication);

export default router;
