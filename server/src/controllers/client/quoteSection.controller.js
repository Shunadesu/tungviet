import QuoteSubmission from '../../models/QuoteSubmission.js';
import { apiResponse } from '../../utils/apiResponse.js';

const sanitizeItems = (raw) => {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 100)
    .map((it) => ({
      productId: typeof it?.productId === 'string' ? it.productId.slice(0, 64) : '',
      name: typeof it?.name === 'string' ? it.name.slice(0, 300) : '',
      softeningPoint: typeof it?.softeningPoint === 'string' ? it.softeningPoint.slice(0, 100) : '',
      imageUrl: typeof it?.imageUrl === 'string' ? it.imageUrl.slice(0, 500) : '',
      quantity: Number.isFinite(Number(it?.quantity)) && Number(it.quantity) > 0
        ? Math.min(Math.floor(Number(it.quantity)), 9999)
        : 1,
    }))
    .filter((it) => it.name);
};

export const submitQuote = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      productInfo,
      message,
      items,
      productType,
      market,
    } = req.body || {};

    if (!name?.trim()) return apiResponse.badRequest(res, 'Tên là bắt buộc');
    if (!email?.trim()) return apiResponse.badRequest(res, 'Email là bắt buộc');
    if (!phone?.trim()) return apiResponse.badRequest(res, 'Số điện thoại là bắt buộc');

    const sanitizedItems = sanitizeItems(items);
    // items[] là optional — form báo giá mới chỉ gửi productInfo (text).
    // Field items vẫn được nhận để tương thích với các client cũ và để
    // các bản ghi lịch sử trong admin vẫn hiển thị được.

    const submission = new QuoteSubmission({
      // Trang khách hàng không có tài khoản nên bản ghi không gắn user.
      // Field userId giữ lại cho các bản ghi cũ đã tồn tại trong DB.
      userId: null,
      name: String(name).trim().slice(0, 120),
      email: String(email).trim().toLowerCase().slice(0, 160),
      phone: String(phone).trim().slice(0, 30),
      company: typeof company === 'string' ? company.trim().slice(0, 160) : '',
      productInfo: typeof productInfo === 'string' ? productInfo.trim().slice(0, 2000) : '',
      message: typeof message === 'string' ? message.trim().slice(0, 2000) : '',
      // Yêu cầu báo giá luôn được xử lý qua email.
      preferredContact: 'email',
      items: sanitizedItems,
      productType: typeof productType === 'string' ? productType.slice(0, 200) : '',
      market: typeof market === 'string' ? market.slice(0, 200) : '',
    });
    await submission.save();
    return apiResponse.created(res, submission, 'Yêu cầu báo giá của bạn đã được gửi');
  } catch (err) { next(err); }
};
