import { careerApplicationService } from '../../services/careerApplication.service.js';
import { apiResponse } from '../../utils/apiResponse.js';

export const getApplications = async (req, res, next) => {
  try {
    const { page, limit, search, status, jobId, from, to } = req.query || {};
    const result = await careerApplicationService.getAdmin({
      page,
      limit,
      search,
      status,
      jobId,
      from,
      to,
    });
    return apiResponse.paginated(res, result.items, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  } catch (err) {
    next(err);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const doc = await careerApplicationService.getById(req.params.id);
    return apiResponse.ok(res, doc);
  } catch (err) {
    next(err);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const doc = await careerApplicationService.update(req.params.id, {
      status: req.body?.status,
      adminNote: req.body?.adminNote,
    });
    return apiResponse.ok(res, doc, 'Cập nhật hồ sơ thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    await careerApplicationService.remove(req.params.id);
    return apiResponse.ok(res, null, 'Đã xoá hồ sơ');
  } catch (err) {
    next(err);
  }
};

export const bulkApplications = async (req, res, next) => {
  try {
    const result = await careerApplicationService.bulk({
      ids: req.body?.ids,
      action: req.body?.action,
      status: req.body?.status,
    });
    return apiResponse.ok(res, result, 'Cập nhật thành công');
  } catch (err) {
    next(err);
  }
};

export const getApplicationStats = async (req, res, next) => {
  try {
    const stats = await careerApplicationService.getStats();
    return apiResponse.ok(res, stats);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/career-applications/:id/cv
 * Tải CV gốc (PDF). Chỉ admin đã đăng nhập mới truy cập được.
 */
export const downloadCv = async (req, res, next) => {
  try {
    const { filePath, originalName } = await careerApplicationService.getCvPath(
      req.params.id
    );
    res.download(filePath, originalName, (err) => {
      if (err && !res.headersSent) next(err);
    });
  } catch (err) {
    next(err);
  }
};
