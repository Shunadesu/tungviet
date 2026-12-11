import mongoose from 'mongoose';
import mongooseDelete from 'mongoose-delete';

/**
 * Tin tuyển dụng.
 *
 * Nội dung JD lưu dạng HTML song ngữ để Admin soạn bằng RichEditor.
 * Bản ghi dùng xoá mềm (mongoose-delete) để hồ sơ ứng tuyển còn tham chiếu
 * tới `jobId` không bị mồ côi khi tin bị xoá.
 */

const employmentTypes = ['full-time', 'part-time', 'internship', 'contract'];
const workModes = ['onsite', 'hybrid', 'remote'];
const experienceLevels = ['intern', 'junior', 'mid', 'senior', 'manager'];

const careerJobSchema = new mongoose.Schema(
  {
    title: {
      vi: { type: String, required: true, trim: true },
      en: { type: String, default: '', trim: true },
    },
    slug: { type: String, required: true, unique: true, trim: true },
    department: {
      vi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    location: {
      vi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    employmentType: {
      type: String,
      enum: employmentTypes,
      default: 'full-time',
    },
    workMode: {
      type: String,
      enum: workModes,
      default: 'onsite',
    },
    experienceLevel: {
      type: String,
      enum: experienceLevels,
      default: 'mid',
    },
    quantity: { type: Number, default: 1, min: 1 },
    salary: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
      currency: { type: String, default: 'VND', trim: true },
      negotiable: { type: Boolean, default: true },
    },
    deadline: { type: Date, default: null },
    description: {
      vi: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    requirements: {
      vi: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    benefits: {
      vi: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    imageUrl: { type: String, default: '' },
    tags: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

careerJobSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: 'all' });
careerJobSchema.index({ isActive: 1, order: 1 });
careerJobSchema.index({ deadline: 1 });
careerJobSchema.index({ isFeatured: 1, publishedAt: -1 });

const CareerJob = mongoose.model('CareerJob', careerJobSchema);

export const CAREER_JOB_ENUMS = {
  employmentTypes,
  workModes,
  experienceLevels,
};

export default CareerJob;
