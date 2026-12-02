/**
 * Seed dữ liệu "Đối tác toàn cầu" (testimonials) vào SiteConfig.
 *
 * Dùng khi DB chưa có bản ghi testimonial nào — trước đó client hiển thị dữ liệu
 * mẫu hardcode trong component (không có dấu tiếng Việt). Bản seed này là dữ
 * liệu thật, song ngữ, có đầy đủ tên / chức danh / công ty / câu trích dẫn /
 * quốc gia.
 *
 * Usage:
 *   node src/scripts/seed-global-partners.js            # chỉ thêm nếu DB chưa có
 *   node src/scripts/seed-global-partners.js --force    # ghi đè toàn bộ danh sách
 *
 * Requires: MONGODB_URI env var.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SiteConfig, { SITE_CONFIG_ID } from '../models/SiteConfig.js';
import { cloneSampleGlobalPartners } from '../data/globalPartners.sample.js';

dotenv.config();

const FORCE = process.argv.includes('--force');

const GLOBAL_PARTNERS = cloneSampleGlobalPartners();

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[seed-global-partners] MONGODB_URI chưa được set');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('[seed-global-partners] đã kết nối MongoDB');

  const config = await SiteConfig.findById(SITE_CONFIG_ID);
  const current = config?.testimonials || [];

  if (!FORCE && current.length > 0) {
    console.log(
      `[seed-global-partners] DB đã có ${current.length} đánh giá — bỏ qua. Dùng --force để ghi đè.`
    );
    await mongoose.disconnect();
    return;
  }

  const payload = GLOBAL_PARTNERS.map((t) => ({ ...t }));

  if (!config) {
    await SiteConfig.create({ _id: SITE_CONFIG_ID, testimonials: payload });
    console.log(`[seed-global-partners] đã tạo SiteConfig với ${payload.length} đánh giá`);
  } else {
    config.testimonials = payload;
    await config.save();
    console.log(`[seed-global-partners] đã ghi ${payload.length} đánh giá vào SiteConfig`);
  }

  await mongoose.disconnect();
  console.log('[seed-global-partners] hoàn tất');
}

run().catch(async (err) => {
  console.error('[seed-global-partners] lỗi:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
