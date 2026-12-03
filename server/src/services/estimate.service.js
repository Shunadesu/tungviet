import Estimate from '../models/Estimate.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_COMPLEXITY = ['Low', 'Medium', 'High'];
const DEFAULT_GROUP = 'Phát triển website';

const toDoc = (item) => ({
  stt: Number(item.stt) || 0,
  feature: item.feature,
  featureEn: item.featureEn || '',
  requirement: item.requirement || '',
  description: item.description || '',
  complexity: ALLOWED_COMPLEXITY.includes(item.complexity) ? item.complexity : 'Medium',
  group: item.group || DEFAULT_GROUP,
  hourlyRate: Number(item.hourlyRate) || 0,
  totalCost: Number(item.totalCost) || 0,
  notes: item.notes || '',
  product: item.product || '',
});

export const estimateService = {
  async listAll() {
    return Estimate.find().sort({ stt: 1 });
  },

  async saveBatch(items) {
    if (!Array.isArray(items)) {
      throw AppError.badRequest('Invalid estimate payload');
    }
    const documents = items.map(toDoc);
    await Estimate.deleteMany({});
    return Estimate.insertMany(documents);
  },

  async getById(id) {
    return Estimate.findById(id).lean();
  },

  /**
   * STT là index unique trong DB — nếu để Mongo tự báo lỗi thì client nhận
   * 500 chung chung, khó hiểu. Kiểm tra trước để trả 400 với thông báo rõ ràng.
   */
  async assertSttAvailable(stt, excludeId = null) {
    const filter = { stt };
    if (excludeId) filter._id = { $ne: excludeId };
    const existing = await Estimate.findOne(filter).select('_id').lean();
    if (existing) {
      throw AppError.badRequest(`STT ${stt} đã tồn tại`, 'DUPLICATE_STT');
    }
  },

  async create(item) {
    const doc = toDoc(item);
    await this.assertSttAvailable(doc.stt);
    return Estimate.create(doc);
  },

  async update(id, item) {
    const doc = toDoc(item);
    await this.assertSttAvailable(doc.stt, id);
    const updated = await Estimate.findByIdAndUpdate(id, doc, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw AppError.notFound('Estimate not found');
    return updated;
  },

  async delete(id) {
    const doc = await Estimate.findByIdAndDelete(id);
    if (!doc) throw AppError.notFound('Estimate not found');
    return doc;
  },
};