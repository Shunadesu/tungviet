import express from 'express';
import { login } from '../controllers/auth.controller.js';

const router = express.Router();

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng nhập quản trị
 *     description: >
 *       Chỉ dành cho tài khoản nội bộ (quản trị viên / biên tập viên).
 *       Trang khách hàng không có chức năng đăng nhập / đăng ký.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Đăng nhập thành công }
 *       401: { description: Sai thông tin đăng nhập }
 *       403: { description: Tài khoản không có quyền truy cập quản trị }
 */
router.post('/login', login);

export default router;
