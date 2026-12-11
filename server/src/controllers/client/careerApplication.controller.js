import { careerApplicationService } from '../../services/careerApplication.service.js';
import { apiResponse } from '../../utils/apiResponse.js';
import { logger } from '../../utils/logger.js';

/**
 * POST /api/client/career-applications
 * Ứng viên nộp hồ sơ (multipart/form-data, file field `cv`).
 */
export const createApplication = async (req, res, next) => {
  try {
    if (!req.file) {
      return apiResponse.badRequest(res, 'Vui lòng đính kèm CV (PDF)', 'MISSING_CV');
    }

    const doc = await careerApplicationService.create({
      jobId: req.body?.jobId,
      name: req.body?.name,
      email: req.body?.email,
      phone: req.body?.phone,
      coverLetter: req.body?.coverLetter,
      consent: req.body?.consent,
      file: req.file,
    });

    return apiResponse.created(
      res,
      {
        _id: doc._id,
        code: `CV-${String(doc._id).slice(-6).toUpperCase()}`,
        name: doc.name,
        email: doc.email,
      },
      'Gửi hồ sơ ứng tuyển thành công'
    );
  } catch (err) {
    logger.warn({ err: err.message, code: err.code }, 'createApplication failed');
    next(err);
  }
};
