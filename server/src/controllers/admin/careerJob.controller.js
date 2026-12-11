import { careerJobService } from '../../services/careerJob.service.js';
import { apiResponse } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/AppError.js';

const normalizeErrorMessage = (err) => err;

export const getAdminJobs = async (req, res, next) => {
  try {
    const { page, limit, search, isActive, expired } = req.query || {};
    const result = await careerJobService.getAdmin({ page, limit, search, isActive, expired });
    return apiResponse.paginated(res, result.items, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  } catch (err) {
    next(normalizeErrorMessage(err));
  }
};

export const getAdminJobById = async (req, res, next) => {
  try {
    const job = await careerJobService.getById(req.params.id);
    return apiResponse.ok(res, job);
  } catch (err) {
    next(err);
  }
};

export const createJob = async (req, res, next) => {
  try {
    if (!req.body?.title?.vi?.trim()) {
      throw AppError.badRequest('Tiêu đề (VI) là bắt buộc', 'MISSING_TITLE');
    }
    const job = await careerJobService.create(req.body);
    return apiResponse.created(res, job, 'Thêm tin tuyển dụng thành công');
  } catch (err) {
    next(err);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const job = await careerJobService.update(req.params.id, req.body);
    return apiResponse.ok(res, job, 'Cập nhật tin tuyển dụng thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    await careerJobService.remove(req.params.id);
    return apiResponse.ok(res, null, 'Đã xoá tin tuyển dụng');
  } catch (err) {
    next(err);
  }
};

export const duplicateJob = async (req, res, next) => {
  try {
    const job = await careerJobService.duplicate(req.params.id);
    return apiResponse.created(res, job, 'Đã nhân bản tin tuyển dụng');
  } catch (err) {
    next(err);
  }
};

export const bulkJobs = async (req, res, next) => {
  try {
    const result = await careerJobService.bulk({
      ids: req.body?.ids,
      action: req.body?.action,
      isActive: req.body?.isActive,
    });
    return apiResponse.ok(res, result, 'Cập nhật thành công');
  } catch (err) {
    next(err);
  }
};

export const reorderJobs = async (req, res, next) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : [];
    const items = await careerJobService.reorder(order);
    return apiResponse.ok(res, items, 'Cập nhật thứ tự thành công');
  } catch (err) {
    next(err);
  }
};
