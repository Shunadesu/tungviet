import mongoose from 'mongoose';

/**
 * Lượt tải file TDS.
 *
 * Trang khách hàng không có tài khoản nên lượt tải được gắn với thông tin
 * liên hệ do khách tự nhập (họ tên, email, số điện thoại, công ty) thay vì
 * userId. `userId` giữ lại (optional) cho các bản ghi cũ đã tồn tại trong DB.
 */
const tdsDownloadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    name: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true, trim: true },
    phone: { type: String, default: '' },
    company: { type: String, default: '' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    tdsUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

tdsDownloadSchema.index({ createdAt: -1 });
tdsDownloadSchema.index({ email: 1, createdAt: -1 });

const TdsDownload = mongoose.model('TdsDownload', tdsDownloadSchema);

export default TdsDownload;
