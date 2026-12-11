import mongoose from 'mongoose';

/**
 * Hồ sơ ứng tuyển.
 *
 * Ứng viên không cần tài khoản. Mỗi hồ sơ lưu thông tin liên hệ, thư giới thiệu
 * và file CV (chỉ PDF, lưu NGOÀI thư mục public — tải xuống qua route admin có
 * xác thực). `jobTitle` là bản sao tiêu đề tại thời điểm nộp để hồ sơ vẫn đọc
 * được nếu tin tuyển dụng bị ẩn/xoá sau đó.
 */
const careerApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CareerJob',
      default: null,
      index: true,
    },
    jobTitle: {
      vi: { type: String, default: '', trim: true },
      en: { type: String, default: '', trim: true },
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    coverLetter: { type: String, default: '', trim: true, maxlength: 5000 },
    consent: { type: Boolean, default: false },
    cvFilename: { type: String, default: '' },
    cvOriginalName: { type: String, default: '' },
    cvSize: { type: Number, default: 0 },
    cvMime: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'reviewing', 'interview', 'hired', 'rejected'],
      default: 'new',
      index: true,
    },
    adminNote: { type: String, default: '', trim: true, maxlength: 5000 },
  },
  { timestamps: true }
);

careerApplicationSchema.index({ createdAt: -1 });
careerApplicationSchema.index({ status: 1, createdAt: -1 });
careerApplicationSchema.index({ email: 1, createdAt: -1 });

const CareerApplication = mongoose.model('CareerApplication', careerApplicationSchema);

export const CAREER_APPLICATION_STATUSES = [
  'new',
  'reviewing',
  'interview',
  'hired',
  'rejected',
];

export default CareerApplication;
