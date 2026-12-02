import mongoose from 'mongoose';
import TdsDownload from '../models/TdsDownload.js';
import { AppError } from '../utils/AppError.js';
import { buildPagination } from '../utils/apiResponse.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const tdsDownloadService = {
  async list({ page = 1, limit = 20, search = '' } = {}) {
    const filter = {};
    const q = String(search || '').trim();
    if (q) {
      const rx = new RegExp(escapeRegex(q.slice(0, 100)), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { company: rx }];
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);

    const [items, total] = await Promise.all([
      TdsDownload.find(filter)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .populate('productId', 'name productCode')
        .lean(),
      TdsDownload.countDocuments(filter),
    ]);

    return { items, pagination: buildPagination(safePage, safeLimit, total) };
  },

  async getDetail(id) {
    if (!mongoose.isValidObjectId(id)) throw AppError.badRequest('ID không hợp lệ', 'INVALID_ID');
    const item = await TdsDownload.findById(id)
      .populate('productId', 'name productCode imageUrl')
      .lean();
    if (!item) throw AppError.notFound('Lượt tải TDS không tồn tại');
    return item;
  },
};
