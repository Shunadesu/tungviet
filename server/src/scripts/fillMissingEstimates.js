/**
 * BỔ SUNG các hạng mục báo giá còn thiếu trong collection `estimates`.
 *
 * Lịch sử:
 *  - App `estimate/` (Vite riêng) bị xoá ở commit 3827368, kéo theo seed
 *    `server/src/seedEstimateVN.js` (thêm ở 6c4fd3a, xoá ở f7a03bd).
 *  - Trong DB hiện còn 9 hạng mục với stt = 0,1,2,3,4,5,6,9,10.
 *    So với bản seed gốc (10 hạng mục, stt 1..10) thì thiếu stt 7 và stt 8.
 *
 * Script này CHỈ INSERT những hạng mục chưa có — không xoá, không sửa các
 * dòng đã tồn tại (nội dung trong DB đã được biên tập riêng, khác bản seed).
 * Chạy lại nhiều lần vẫn an toàn (idempotent).
 *
 * Chạy:  cd server && npm run seed:estimate:fill
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Estimate from '../models/Estimate.js';

dotenv.config();

const HOURLY_RATE = 450000; // VND/giờ — đơn giá khởi điểm, admin chỉnh được

// Nội dung lấy nguyên văn từ server/src/seedEstimateVN.js (commit 6c4fd3a).
const MISSING_ITEMS = [
  {
    stt: 7,
    feature: 'Thanh toán & Vận chuyển',
    requirement: 'COD + 1 cổng online (VNPay/MoMo) + 1 đơn vị vận chuyển (GHN/GHTK).',
    description:
      'Tích hợp COD và 1 cổng thanh toán online phổ biến (VNPay hoặc MoMo) xử lý callback/IPN, đối soát giao dịch. Tích hợp API đơn vị vận chuyển (GHN hoặc GHTK) để tính phí, tạo đơn và theo dõi trạng thái đơn.',
  },
  {
    stt: 8,
    feature: 'Thông báo & Upload media',
    requirement: 'Email SMTP + SMS provider + Upload ảnh lên cloud (Cloudinary/S3).',
    description:
      'Tích hợp SMTP (SendGrid/Mailgun) gửi email tự động: xác nhận đơn, cập nhật vận chuyển, abandoned cart, newsletter. SMS provider cho thông báo quan trọng. Module upload media lên cloud storage với tối ưu ảnh tự động.',
  },
];

const buildDoc = (item) => ({
  stt: item.stt,
  feature: item.feature,
  requirement: item.requirement,
  description: item.description,
  complexity: 'Medium',
  estimatedHours: 0,
  estimatedDays: 0,
  hourlyRate: HOURLY_RATE,
  totalCost: 0,
  notes: '',
  product: '',
});

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingStts = new Set(
      (await Estimate.find().select('stt').lean()).map((doc) => doc.stt)
    );

    const toInsert = MISSING_ITEMS.filter((item) => !existingStts.has(item.stt));

    if (toInsert.length === 0) {
      console.log('Không thiếu hạng mục nào — dữ liệu đã đầy đủ, không insert gì.');
    } else {
      await Estimate.insertMany(toInsert.map(buildDoc));
      console.log(`Đã bổ sung ${toInsert.length} hạng mục:`);
      toInsert.forEach((item) => console.log(`  ${item.stt}. ${item.feature}`));
    }

    const all = await Estimate.find().sort({ stt: 1 }).lean();
    console.log('---------------------------------------------------------');
    console.log(`Tổng số hạng mục hiện tại: ${all.length}`);
    all.forEach((doc) => {
      console.log(
        `  ${String(doc.stt).padStart(2)}. ${doc.feature} ` +
          `(${doc.estimatedHours}h / ${doc.estimatedDays} ngày / ${doc.totalCost.toLocaleString('vi-VN')} đ)`
      );
    });

    await mongoose.disconnect();
    console.log('Done.');
    process.exit(0);
  } catch (error) {
    console.error('Bổ sung hạng mục thất bại:', error);
    process.exit(1);
  }
};

run();
