import { careerJobService, localizeJob } from '../../services/careerJob.service.js';
import { apiResponse } from '../../utils/apiResponse.js';
import { resolveLocale } from '../../utils/i18n.js';
import { toAbsoluteUploadUrls } from '../../utils/imageUrl.js';
import { AppError } from '../../utils/AppError.js';

/**
 * GET /api/public/career-jobs
 * Danh sách tin tuyển dụng còn hiệu lực cho trang Career.
 */
export const getPublicJobs = async (req, res, next) => {
  try {
    const locale = resolveLocale(req);
    const { page, limit, search, department, location, employmentType, workMode, featured, sort } =
      req.query || {};

    const result = await careerJobService.getPublic({
      page,
      limit,
      search,
      department,
      location,
      employmentType,
      workMode,
      featured,
      sort,
    });

    const items = (result.items || []).map((job) =>
      toAbsoluteUploadUrls(localizeJob(job, locale))
    );

    return apiResponse.paginated(
      res,
      items,
      { page: result.page, limit: result.limit, total: result.total },
      undefined
    );
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/public/career-jobs/filters
 * Danh sách phòng ban / địa điểm để dựng bộ lọc.
 */
export const getPublicJobFilters = async (req, res, next) => {
  try {
    const filters = await careerJobService.getFilterOptions();
    return apiResponse.ok(res, filters);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/public/career-jobs/:slug
 * Chi tiết một tin tuyển dụng + tin liên quan.
 */
export const getPublicJobBySlug = async (req, res, next) => {
  try {
    const locale = resolveLocale(req);
    const job = await careerJobService.getPublicBySlug(req.params.slug);
    if (!job) {
      throw AppError.notFound('Không tìm thấy tin tuyển dụng', 'JOB_NOT_FOUND');
    }

    const related = await careerJobService.getRelated(job._id, {
      department: job.department?.vi || '',
      limit: 3,
    });

    return apiResponse.ok(
      res,
      toAbsoluteUploadUrls({
        job: localizeJob(job, locale),
        related: related.map((item) => localizeJob(item, locale)),
      })
    );
  } catch (err) {
    next(err);
  }
};
