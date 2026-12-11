import express from 'express';
import {
  getAdminJobs,
  getAdminJobById,
  createJob,
  updateJob,
  deleteJob,
  duplicateJob,
  bulkJobs,
  reorderJobs,
} from '../../controllers/admin/careerJob.controller.js';
import { adminAuth } from '../../middlewares/auth.js';

const router = express.Router();

router.get('/', adminAuth, getAdminJobs);
router.post('/', adminAuth, createJob);

// Các route cố định phải đứng trước `/:id` để không bị hiểu là ObjectId.
router.post('/bulk', adminAuth, bulkJobs);
router.post('/reorder', adminAuth, reorderJobs);
router.post('/:id/duplicate', adminAuth, duplicateJob);

router.get('/:id', adminAuth, getAdminJobById);
router.put('/:id', adminAuth, updateJob);
router.delete('/:id', adminAuth, deleteJob);

export default router;
