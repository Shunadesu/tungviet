import express from 'express';
import {
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  bulkApplications,
  getApplicationStats,
  downloadCv,
} from '../../controllers/admin/careerApplication.controller.js';
import { adminAuth } from '../../middlewares/auth.js';

const router = express.Router();

router.get('/', adminAuth, getApplications);
router.get('/stats', adminAuth, getApplicationStats);
router.post('/bulk', adminAuth, bulkApplications);
router.get('/:id/cv', adminAuth, downloadCv);
router.get('/:id', adminAuth, getApplicationById);
router.put('/:id', adminAuth, updateApplication);
router.delete('/:id', adminAuth, deleteApplication);

export default router;
