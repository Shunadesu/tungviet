import mongoose from 'mongoose';
import CareerJob from '../models/CareerJob.js';
import { AppError } from '../utils/AppError.js';
import { invalidatePublicCache } from '../utils/cache.js';

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const pickLocale = (field, locale) => {
  const vi = field?.vi || '';
  const en = field?.en || '';
  if (locale === 'en') return String(en).trim() ? en : vi;
  return vi || en || '';
};

/** Bản ghi đã địa phương hoá cho trang public (một ngôn ngữ). */
export const localizeJob = (job, locale = 'vi') => {
  if (!job) return job;
  const obj = typeof job.toObject === 'function' ? job.toObject() : job;
  return {
    _id: obj._id,
    slug: obj.slug,
    title: pickLocale(obj.title, locale),
    department: pickLocale(obj.department, locale),
    location: pickLocale(obj.location, locale),
    employmentType: obj.employmentType,
    workMode: obj.workMode,
    experienceLevel: obj.experienceLevel,
    quantity: obj.quantity || 1,
    salary: obj.salary || null,
    deadline: obj.deadline || null,
    description: pickLocale(obj.description, locale),
    requirements: pickLocale(obj.requirements, locale),
    benefits: pickLocale(obj.benefits, locale),
    imageUrl: obj.imageUrl || '',
    tags: Array.isArray(obj.tags) ? obj.tags : [],
    isFeatured: obj.isFeatured === true,
    viewCount: obj.viewCount || 0,
    seoTitle: obj.seoTitle || '',
    seoDescription: obj.seoDescription || '',
    publishedAt: obj.publishedAt || obj.createdAt,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

const isExpired = (deadline) => {
  if (!deadline) return false;
  const ts = new Date(deadline).getTime();
  return Number.isFinite(ts) && ts < Date.now();
};

/** Điều kiện lọc tin còn hiệu lực cho trang public. */
const publicFilter = () => ({
  isActive: true,
  $or: [{ deadline: null }, { deadline: { $gte: new Date() } }],
});

const buildSearchFilter = (search) => {
  if (!search || !String(search).trim()) return null;
  const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return {
    $or: [
      { 'title.vi': regex },
      { 'title.en': regex },
      { 'department.vi': regex },
      { 'department.en': regex },
      { 'location.vi': regex },
      { 'location.en': regex },
      { tags: regex },
    ],
  };
};

const normalizeOrderList = (orderList = []) =>
  orderList
    .filter((item) => item && item._id)
    .map((item) => ({
      updateOne: {
        filter: { _id: item._id },
        update: { order: Number(item.order) || 0 },
      },
    }));

export const careerJobService = {
  async getPublic({
    page = 1,
    limit = 9,
    search,
    department,
    location,
    employmentType,
    workMode,
    featured,
    sort,
  } = {}) {
    const filter = publicFilter();
    const and = [];

    const searchFilter = buildSearchFilter(search);
    if (searchFilter) and.push(searchFilter);
    if (department) and.push({ 'department.vi': department });
    if (location) and.push({ 'location.vi': location });
    if (employmentType) filter.employmentType = employmentType;
    if (workMode) filter.workMode = workMode;
    if (featured === true || featured === 'true') filter.isFeatured = true;
    if (and.length) filter.$and = and;

    const safeLimit = Math.min(Math.max(Number(limit) || 9, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const skip = (safePage - 1) * safeLimit;

    const sortSpec =
      sort === 'deadline'
        ? { deadline: 1, order: 1, publishedAt: -1 }
        : sort === 'newest'
          ? { publishedAt: -1, createdAt: -1 }
          : { order: 1, isFeatured: -1, publishedAt: -1 };

    const [items, total] = await Promise.all([
      CareerJob.find(filter).sort(sortSpec).skip(skip).limit(safeLimit).lean(),
      CareerJob.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit,
      pages: Math.ceil(total / safeLimit) || 0,
    };
  },

  /** 3 tin nổi bật/mới nhất cho section trang chủ. */
  async getHomeFeatured(limit = 3) {
    const safeLimit = Math.min(Math.max(Number(limit) || 3, 1), 12);
    const [featured, latest] = await Promise.all([
      CareerJob.find({ ...publicFilter(), isFeatured: true })
        .sort({ order: 1, publishedAt: -1 })
        .limit(safeLimit)
        .lean(),
      CareerJob.find(publicFilter())
        .sort({ order: 1, publishedAt: -1 })
        .limit(safeLimit)
        .lean(),
    ]);

    if (featured.length >= safeLimit) return featured.slice(0, safeLimit);

    const seen = new Set(featured.map((j) => String(j._id)));
    const merged = [...featured];
    for (const job of latest) {
      if (merged.length >= safeLimit) break;
      if (seen.has(String(job._id))) continue;
      merged.push(job);
    }
    return merged;
  },

  async getPublicBySlug(slug) {
    const job = await CareerJob.findOneAndUpdate(
      { slug, ...publicFilter() },
      { $inc: { viewCount: 1 } },
      { new: true }
    ).lean();
    return job;
  },

  async getRelated(jobId, { department, limit = 3 } = {}) {
    const filter = {
      ...publicFilter(),
      _id: { $ne: jobId },
    };
    if (department) filter['department.vi'] = department;
    const items = await CareerJob.find(filter)
      .sort({ order: 1, publishedAt: -1 })
      .limit(Math.min(Math.max(Number(limit) || 3, 1), 6))
      .lean();

    // Nếu cùng phòng ban không đủ, bổ sung tin mới nhất.
    if (items.length >= limit || !department) return items;
    const seen = new Set(items.map((j) => String(j._id)));
    seen.add(String(jobId));
    const fallback = await CareerJob.find(publicFilter())
      .sort({ order: 1, publishedAt: -1 })
      .limit(limit + seen.size)
      .lean();
    for (const job of fallback) {
      if (items.length >= limit) break;
      if (seen.has(String(job._id))) continue;
      items.push(job);
    }
    return items;
  },

  async getFilterOptions() {
    const [departments, locations] = await Promise.all([
      CareerJob.distinct('department.vi', publicFilter()),
      CareerJob.distinct('location.vi', publicFilter()),
    ]);
    const clean = (arr) => arr.map((v) => String(v || '').trim()).filter(Boolean).sort();
    return { departments: clean(departments), locations: clean(locations) };
  },

  async getAdmin({ page = 1, limit = 20, search, isActive, expired } = {}) {
    const filter = {};
    const searchFilter = buildSearchFilter(search);
    if (searchFilter) Object.assign(filter, searchFilter);
    if (isActive === true || isActive === 'true') filter.isActive = true;
    if (isActive === false || isActive === 'false') filter.isActive = false;

    if (expired === true || expired === 'true') {
      filter.deadline = { $lt: new Date() };
    } else if (expired === false || expired === 'false') {
      filter.$or = [{ deadline: null }, { deadline: { $gte: new Date() } }];
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      CareerJob.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
      CareerJob.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit,
      pages: Math.ceil(total / safeLimit) || 0,
    };
  },

  async getById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw AppError.badRequest('id không hợp lệ', 'INVALID_ID');
    }
    const job = await CareerJob.findById(id).lean();
    if (!job) throw AppError.notFound('Không tìm thấy tin tuyển dụng', 'JOB_NOT_FOUND');
    return job;
  },

  async create(data) {
    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title?.vi || data.title?.en || '');
    const safeBase = baseSlug || `job-${Date.now()}`;
    let finalSlug = safeBase;
    if (await CareerJob.exists({ slug: finalSlug })) {
      finalSlug = `${safeBase}-${Date.now()}`;
    }

    const maxOrder = await CareerJob.findOne({}, 'order').sort({ order: -1 }).lean();
    const order = typeof data.order === 'number' ? data.order : (maxOrder?.order ?? -1) + 1;

    const doc = await CareerJob.create({
      ...data,
      slug: finalSlug,
      order,
    });
    invalidatePublicCache();
    return doc.toObject();
  },

  async update(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw AppError.badRequest('id không hợp lệ', 'INVALID_ID');
    }
    const current = await CareerJob.findById(id);
    if (!current) throw AppError.notFound('Không tìm thấy tin tuyển dụng', 'JOB_NOT_FOUND');

    const update = { ...data };

    // Cho phép đổi slug; nếu trùng với tin khác thì thêm hậu tố thời gian.
    if (typeof update.slug === 'string' && update.slug.trim()) {
      const nextSlug = slugify(update.slug);
      const duplicate = await CareerJob.exists({ slug: nextSlug, _id: { $ne: id } });
      update.slug = duplicate ? `${nextSlug}-${Date.now()}` : nextSlug;
    } else {
      delete update.slug;
    }

    Object.assign(current, update);
    await current.save();
    invalidatePublicCache();
    return current.toObject();
  },

  async remove(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw AppError.badRequest('id không hợp lệ', 'INVALID_ID');
    }
    const job = await CareerJob.findById(id);
    if (!job) throw AppError.notFound('Không tìm thấy tin tuyển dụng', 'JOB_NOT_FOUND');
    await job.delete();
    invalidatePublicCache();
    return true;
  },

  async duplicate(id) {
    const source = await this.getById(id);
    const titleVi = `${source.title?.vi || ''} (bản sao)`.trim();
    const created = await this.create({
      ...source,
      _id: undefined,
      title: { vi: titleVi, en: source.title?.en || '' },
      slug: '',
      isActive: false,
      isFeatured: false,
      publishedAt: new Date(),
      viewCount: 0,
      order: undefined,
    });
    return created;
  },

  async bulk({ ids = [], action, isActive } = {}) {
    const objectIds = ids
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));
    if (objectIds.length === 0) {
      throw AppError.badRequest('ids phải là mảng không rỗng', 'INVALID_FIELD');
    }

    if (action === 'delete') {
      const result = await CareerJob.delete({ _id: { $in: objectIds } });
      invalidatePublicCache();
      return { removed: result.modifiedCount ?? result.n ?? 0 };
    }
    if (action === 'toggleActive') {
      const result = await CareerJob.updateMany(
        { _id: { $in: objectIds } },
        { $set: { isActive: isActive === true } }
      );
      invalidatePublicCache();
      return { modified: result.modifiedCount ?? 0 };
    }
    throw AppError.badRequest(`Hành động không hỗ trợ: ${action}`, 'INVALID_FIELD');
  },

  async reorder(orderList = []) {
    const ops = normalizeOrderList(orderList);
    if (ops.length === 0) return [];
    await CareerJob.bulkWrite(ops);
    invalidatePublicCache();
    return CareerJob.find({ _id: { $in: ops.map((o) => o.updateOne.filter._id) } })
      .sort({ order: 1 })
      .lean();
  },

  isExpired,
  localizeJob,
};

export default careerJobService;
