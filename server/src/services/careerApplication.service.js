import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';
import CareerApplication from '../models/CareerApplication.js';
import CareerJob from '../models/CareerJob.js';
import { CV_UPLOAD_DIR } from '../middlewares/upload.js';
import { AppError } from '../utils/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\s().-]{8,20}$/;

const cleanText = (value, max = 2000) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

/** Xoá file CV (dùng path.basename để chặn path traversal). */
const removeCvFile = async (filename) => {
  if (!filename) return;
  const safeName = path.basename(filename);
  const filePath = path.join(CV_UPLOAD_DIR, safeName);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(CV_UPLOAD_DIR) + path.sep)) return;
  try {
    await fs.unlink(resolved);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
};

const buildDateRange = (from, to) => {
  const range = {};
  const start = from ? new Date(from) : null;
  const end = to ? new Date(to) : null;
  if (start && !Number.isNaN(start.getTime())) range.$gte = start;
  if (end && !Number.isNaN(end.getTime())) {
    // `to` là ngày kết thúc → cộng 1 ngày để bao trọn ngày đó.
    end.setDate(end.getDate() + 1);
    range.$lt = end;
  }
  return Object.keys(range).length ? range : null;
};

export const careerApplicationService = {
  async create({ jobId, name, email, phone, coverLetter, consent, file } = {}) {
    const cleanName = cleanText(name, 120);
    const cleanEmail = cleanText(email, 160).toLowerCase();
    const cleanPhone = cleanText(phone, 30);
    const cleanCover = cleanText(coverLetter, 5000);

    if (!cleanName) throw AppError.badRequest('Họ tên là bắt buộc', 'MISSING_NAME');
    if (!cleanEmail) throw AppError.badRequest('Email là bắt buộc', 'MISSING_EMAIL');
    if (!EMAIL_REGEX.test(cleanEmail)) throw AppError.badRequest('Email không hợp lệ', 'INVALID_EMAIL');
    if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
      throw AppError.badRequest('Số điện thoại không hợp lệ', 'INVALID_PHONE');
    }
    if (consent !== true && consent !== 'true') {
      throw AppError.badRequest(
        'Vui lòng đồng ý cho phép xử lý dữ liệu cá nhân',
        'MISSING_CONSENT'
      );
    }
    if (!file) throw AppError.badRequest('Vui lòng đính kèm CV (PDF)', 'MISSING_CV');

    let job = null;
    if (jobId) {
      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        throw AppError.badRequest('jobId không hợp lệ', 'INVALID_JOB_ID');
      }
      job = await CareerJob.findOne({ _id: jobId, isActive: true }).select('_id title').lean();
      if (!job) throw AppError.notFound('Không tìm thấy vị trí tuyển dụng', 'JOB_NOT_FOUND');
    }

    const doc = await CareerApplication.create({
      jobId: job ? job._id : null,
      jobTitle: {
        vi: job?.title?.vi || '',
        en: job?.title?.en || '',
      },
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      coverLetter: cleanCover,
      consent: true,
      cvFilename: file.filename,
      cvOriginalName: cleanText(file.originalname, 255),
      cvSize: file.size || 0,
      cvMime: file.mimetype || 'application/pdf',
      status: 'new',
    });

    return doc.toObject();
  },

  async getAdmin({
    page = 1,
    limit = 20,
    search,
    status,
    jobId,
    from,
    to,
  } = {}) {
    const filter = {};
    if (status) filter.status = status;
    if (jobId && mongoose.Types.ObjectId.isValid(jobId)) {
      filter.jobId = new mongoose.Types.ObjectId(jobId);
    }

    const range = buildDateRange(from, to);
    if (range) filter.createdAt = range;

    if (search && String(search).trim()) {
      const regex = new RegExp(
        String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );
      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { 'jobTitle.vi': regex },
        { 'jobTitle.en': regex },
      ];
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      CareerApplication.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      CareerApplication.countDocuments(filter),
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
    const doc = await CareerApplication.findById(id).lean();
    if (!doc) throw AppError.notFound('Không tìm thấy hồ sơ', 'APPLICATION_NOT_FOUND');
    return doc;
  },

  async update(id, { status, adminNote } = {}) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw AppError.badRequest('id không hợp lệ', 'INVALID_ID');
    }
    const allowed = CareerApplication.schema.path('status').enumValues || [];
    const update = {};
    if (status !== undefined) {
      if (!allowed.includes(status)) {
        throw AppError.badRequest('Trạng thái không hợp lệ', 'INVALID_STATUS');
      }
      update.status = status;
    }
    if (adminNote !== undefined) {
      update.adminNote = cleanText(adminNote, 5000);
    }
    const doc = await CareerApplication.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();
    if (!doc) throw AppError.notFound('Không tìm thấy hồ sơ', 'APPLICATION_NOT_FOUND');
    return doc;
  },

  async remove(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw AppError.badRequest('id không hợp lệ', 'INVALID_ID');
    }
    const doc = await CareerApplication.findById(id);
    if (!doc) throw AppError.notFound('Không tìm thấy hồ sơ', 'APPLICATION_NOT_FOUND');
    await removeCvFile(doc.cvFilename);
    await doc.deleteOne();
    return true;
  },

  async bulk({ ids = [], action, status } = {}) {
    const objectIds = ids
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));
    if (objectIds.length === 0) {
      throw AppError.badRequest('ids phải là mảng không rỗng', 'INVALID_FIELD');
    }

    if (action === 'delete') {
      const docs = await CareerApplication.find({ _id: { $in: objectIds } })
        .select('cvFilename')
        .lean();
      await Promise.all(docs.map((d) => removeCvFile(d.cvFilename)));
      const result = await CareerApplication.deleteMany({ _id: { $in: objectIds } });
      return { removed: result.deletedCount ?? 0 };
    }

    if (action === 'setStatus') {
      const allowed = CareerApplication.schema.path('status').enumValues || [];
      if (!allowed.includes(status)) {
        throw AppError.badRequest('Trạng thái không hợp lệ', 'INVALID_STATUS');
      }
      const result = await CareerApplication.updateMany(
        { _id: { $in: objectIds } },
        { $set: { status } }
      );
      return { modified: result.modifiedCount ?? 0 };
    }

    throw AppError.badRequest(`Hành động không hỗ trợ: ${action}`, 'INVALID_FIELD');
  },

  async getStats() {
    const rows = await CareerApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const counts = rows.reduce((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    return {
      total,
      new: counts.new || 0,
      reviewing: counts.reviewing || 0,
      interview: counts.interview || 0,
      hired: counts.hired || 0,
      rejected: counts.rejected || 0,
    };
  },

  /** Đường dẫn file CV an toàn để route admin stream về client. */
  async getCvPath(id) {
    const doc = await this.getById(id);
    if (!doc.cvFilename) {
      throw AppError.notFound('Hồ sơ chưa có CV đính kèm', 'CV_NOT_FOUND');
    }
    const safeName = path.basename(doc.cvFilename);
    const filePath = path.resolve(path.join(CV_UPLOAD_DIR, safeName));
    if (!filePath.startsWith(path.resolve(CV_UPLOAD_DIR) + path.sep)) {
      throw AppError.badRequest('Đường dẫn CV không hợp lệ', 'INVALID_CV_PATH');
    }
    return { filePath, originalName: doc.cvOriginalName || safeName };
  },
};

export default careerApplicationService;
