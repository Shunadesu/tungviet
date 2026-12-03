/**
 * NẠP BẢNG BÁO GIÁ WEBSITE TÙNG VIỆT
 *
 * Upsert 18 hạng mục vào collection `estimates` theo `stt` (unique index),
 * rồi in bảng tổng hợp theo nhóm. Script idempotent — chạy lại nhiều lần
 * cho kết quả giống nhau.
 *
 * Kiểm tra số liệu ngay trong script:
 *   - Tổng chung phải = 10.000.000đ
 *   - Nhóm "Phát triển website" phải = 4.000.000đ
 *   - Nhóm "Dịch vụ nội dung song ngữ" phải = 6.000.000đ
 *   - Nhóm "Dịch vụ phát sinh (tuỳ chọn)" phải = 0đ (không tính vào tổng)
 *
 * Chạy:  cd server && npm run seed:estimate:pricing
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Estimate from '../models/Estimate.js';
import {
  ALL_ITEMS,
  GROUPS,
  GROUP_ORDER,
  TARGET_TOTAL,
  DEV_TOTAL,
  CONTENT_TOTAL,
} from '../data/estimatePricing.js';

dotenv.config();

const fmt = (value) => Number(value || 0).toLocaleString('vi-VN') + ' đ';

const buildDoc = (item) => ({
  stt: item.stt,
  group: item.group,
  feature: item.feature,
  featureEn: item.featureEn || '',
  requirement: item.requirement || '',
  description: item.description || '',
  complexity: item.complexity || 'Medium',
  hourlyRate: Number(item.hourlyRate) || 0,
  totalCost: Number(item.totalCost) || 0,
  notes: item.notes || '',
  product: item.product || '',
});

/** Tổng tiền của 1 nhóm trong tập hạng mục. */
const sumGroup = (items, group) =>
  items.reduce((sum, item) => sum + (item.group === group ? item.totalCost || 0 : 0), 0);

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const docs = ALL_ITEMS.map(buildDoc);

    // Upsert theo stt — không xoá dữ liệu cũ trước để tránh rơi dữ liệu
    // nếu script lỗi giữa chừng.
    await Estimate.bulkWrite(
      docs.map((doc) => ({
        updateOne: {
          filter: { stt: doc.stt },
          update: { $set: doc },
          upsert: true,
        },
      }))
    );

    // Xoá 2 field đã bỏ khỏi schema (số giờ / số ngày) ở các doc cũ.
    // Dùng raw collection: Mongoose strict mode loại bỏ path không có trong
    // schema khỏi câu update, nên updateMany trên model sẽ không xoá được.
    const legacyUnset = await mongoose.connection.db.collection('estimates').updateMany(
      { $or: [{ estimatedHours: { $exists: true } }, { estimatedDays: { $exists: true } }] },
      { $unset: { estimatedHours: '', estimatedDays: '' } }
    );
    if (legacyUnset.modifiedCount > 0) {
      console.log(`Đã xoá field số giờ/số ngày ở ${legacyUnset.modifiedCount} hạng mục cũ.`);
    }

    // Xoá các hạng mục không còn trong danh sách (stt ngoài 0..17).
    const validStts = docs.map((doc) => doc.stt);
    const removed = await Estimate.deleteMany({ stt: { $nin: validStts } });

    console.log(`Đã upsert ${docs.length} hạng mục.`);
    if (removed.deletedCount > 0) {
      console.log(`Đã xoá ${removed.deletedCount} hạng mục không còn trong danh sách.`);
    }

    // --- Tổng hợp theo nhóm ---
    console.log('---------------------------------------------------------');
    GROUP_ORDER.forEach((group) => {
      const items = ALL_ITEMS.filter((item) => item.group === group);
      const total = sumGroup(ALL_ITEMS, group);
      console.log(`${group}: ${items.length} hạng mục — ${fmt(total)}`);
    });

    const grandTotal = ALL_ITEMS.reduce((sum, item) => sum + (item.totalCost || 0), 0);
    const devTotal = sumGroup(ALL_ITEMS, GROUPS.DEV);
    const contentTotal = sumGroup(ALL_ITEMS, GROUPS.CONTENT);
    const optionalTotal = sumGroup(ALL_ITEMS, GROUPS.OPTIONAL);

    console.log('---------------------------------------------------------');
    console.log('Chi tiết từng hạng mục:');
    ALL_ITEMS.forEach((item) => {
      const unit = item.hourlyRate ? ` | đơn giá ${fmt(item.hourlyRate)}` : '';
      console.log(
        `  ${String(item.stt).padStart(2)}. [${item.group}] ${item.feature} — ${fmt(
          item.totalCost
        )}${unit}${item.notes ? ` | ${item.notes}` : ''}`
      );
    });
    console.log('---------------------------------------------------------');
    console.log(`TỔNG BÁO GIÁ: ${fmt(grandTotal)}`);

    // --- Kiểm tra số liệu ---
    const errors = [];
    if (grandTotal !== TARGET_TOTAL) {
      errors.push(`Tổng chung = ${fmt(grandTotal)}, cần ${fmt(TARGET_TOTAL)}`);
    }
    if (devTotal !== DEV_TOTAL) {
      errors.push(`Nhóm "${GROUPS.DEV}" = ${fmt(devTotal)}, cần ${fmt(DEV_TOTAL)}`);
    }
    if (contentTotal !== CONTENT_TOTAL) {
      errors.push(`Nhóm "${GROUPS.CONTENT}" = ${fmt(contentTotal)}, cần ${fmt(CONTENT_TOTAL)}`);
    }
    if (optionalTotal !== 0) {
      errors.push(`Nhóm "${GROUPS.OPTIONAL}" = ${fmt(optionalTotal)}, cần 0 đ (không tính vào tổng)`);
    }

    if (errors.length > 0) {
      console.error('SỐ LIỆU KHÔNG KHỚP:');
      errors.forEach((msg) => console.error(`  - ${msg}`));
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log('Số liệu khớp: tổng 10.000.000 đ — phát triển 4.000.000 đ — nội dung 6.000.000 đ.');
    console.log('Done.');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Nạp bảng báo giá thất bại:', error);
    process.exit(1);
  }
};

run();
