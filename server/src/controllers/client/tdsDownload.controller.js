import mongoose from 'mongoose';
import Product from '../../models/Product.js';
import TdsDownload from '../../models/TdsDownload.js';
import { apiResponse } from '../../utils/apiResponse.js';

const PHONE_REGEX = /^[0-9+\s().-]{8,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Ghi nhận một lượt tải TDS của khách (không cần đăng nhập).
 * Thông tin liên hệ do khách nhập ở form trước khi tải được lưu kèm bản ghi.
 */
export const recordTdsDownload = async (req, res, next) => {
  try {
    const { productId, name, email, phone, company } = req.body || {};

    if (!mongoose.isValidObjectId(productId)) {
      return apiResponse.badRequest(res, 'productId không hợp lệ');
    }

    const cleanName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 160) : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 30) : '';
    const cleanCompany = typeof company === 'string' ? company.trim().slice(0, 160) : '';

    if (!cleanName) return apiResponse.badRequest(res, 'Họ tên là bắt buộc');
    if (!cleanEmail) return apiResponse.badRequest(res, 'Email là bắt buộc');
    if (!EMAIL_REGEX.test(cleanEmail)) return apiResponse.badRequest(res, 'Email không hợp lệ');
    if (!cleanPhone) return apiResponse.badRequest(res, 'Số điện thoại là bắt buộc');
    if (!PHONE_REGEX.test(cleanPhone)) return apiResponse.badRequest(res, 'Số điện thoại không hợp lệ');

    const product = await Product.findOne({ _id: productId, isActive: { $ne: false } })
      .select('_id tdsUrl')
      .lean();
    if (!product) return apiResponse.notFound(res, 'Không tìm thấy sản phẩm');
    if (!product.tdsUrl) return apiResponse.notFound(res, 'Sản phẩm chưa có TDS');

    await TdsDownload.create({
      userId: null,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      company: cleanCompany,
      productId: product._id,
      tdsUrl: product.tdsUrl,
    });

    return apiResponse.created(res, { tdsUrl: product.tdsUrl }, 'Đã ghi nhận lượt tải TDS');
  } catch (err) {
    next(err);
  }
};
