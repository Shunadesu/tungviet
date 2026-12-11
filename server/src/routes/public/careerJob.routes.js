import express from 'express';
import {
  getPublicJobs,
  getPublicJobFilters,
  getPublicJobBySlug,
} from '../../controllers/public/careerJob.controller.js';

const router = express.Router();

/**
 * @openapi
 * /api/public/career-jobs:
 *   get:
 *     tags: [Public]
 *     summary: Danh sách tin tuyển dụng còn hiệu lực
 *     parameters:
 *       - in: query
 *         name: lang
 *         schema: { type: string, enum: [vi, en] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 9 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: department
 *         schema: { type: string }
 *       - in: query
 *         name: location
 *         schema: { type: string }
 *       - in: query
 *         name: employmentType
 *         schema: { type: string, enum: [full-time, part-time, internship, contract] }
 *       - in: query
 *         name: workMode
 *         schema: { type: string, enum: [onsite, hybrid, remote] }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [deadline, newest] }
 *     responses:
 *       200: { description: OK }
 */
router.get('/', getPublicJobs);

/**
 * @openapi
 * /api/public/career-jobs/filters:
 *   get:
 *     tags: [Public]
 *     summary: Danh sách phòng ban & địa điểm cho bộ lọc
 *     responses:
 *       200: { description: OK }
 */
router.get('/filters', getPublicJobFilters);

/**
 * @openapi
 * /api/public/career-jobs/{slug}:
 *   get:
 *     tags: [Public]
 *     summary: Chi tiết tin tuyển dụng
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: lang
 *         schema: { type: string, enum: [vi, en] }
 *     responses:
 *       200: { description: OK }
 *       404: { description: Không tìm thấy }
 */
router.get('/:slug', getPublicJobBySlug);

export default router;
