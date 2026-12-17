/**
 * Seed dữ liệu section "Our Strengths" vào SiteConfig.
 *
 * Dựa theo thiết kế: video nhà máy + heading "Built for reliable supply."
 * và 5 điểm mạnh (song ngữ VI/EN):
 *   - SINCE 2011 / Over 15 years of experience
 *   - 25,000 MT/year / Production capacity
 *   - 30+ countries / Export markets
 *   - STRONG R&D / Innovation for your success
 *   - CUSTOMER SERVICE / On-time delivery
 *
 * Usage:
 *   node src/scripts/seed-strengths.js            # chỉ ghi nếu DB chưa có dữ liệu
 *   node src/scripts/seed-strengths.js --force    # ghi đè toàn bộ section
 *
 * Requires: MONGODB_URI env var (server/.env).
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SiteConfig, { SITE_CONFIG_ID } from '../models/SiteConfig.js';

dotenv.config();

const FORCE = process.argv.includes('--force');

const STRENGTHS = {
  title: {
    vi: 'Điểm mạnh của Tùng Việt',
    en: 'Our Strengths',
  },
  heading: {
    vi: 'Xây dựng để đảm bảo nguồn cung ổn định.',
    en: 'Built for reliable supply.',
  },
  // Video để trống: admin tự thêm link YouTube hoặc upload tại Admin > Our Strengths.
  videoUrl: '',
  videoKind: 'youtube',
  items: [
    {
      title: { vi: 'TỪ NĂM 2011', en: 'SINCE 2011' },
      description: {
        vi: 'Hơn 15 năm kinh nghiệm',
        en: 'Over 15 years of experience',
      },
      order: 0,
      active: true,
    },
    {
      title: { vi: '25.000 TẤN/NĂM', en: '25,000 MT/year' },
      description: {
        vi: 'Công suất sản xuất',
        en: 'Production capacity',
      },
      order: 1,
      active: true,
    },
    {
      title: { vi: 'HƠN 30 QUỐC GIA', en: '30+ countries' },
      description: {
        vi: 'Thị trường xuất khẩu',
        en: 'Export markets',
      },
      order: 2,
      active: true,
    },
    {
      title: { vi: 'R&D MẠNH', en: 'STRONG R&D' },
      description: {
        vi: 'Đổi mới vì thành công của bạn',
        en: 'Innovation for your success',
      },
      order: 3,
      active: true,
    },
    {
      title: { vi: 'DỊCH VỤ KHÁCH HÀNG', en: 'CUSTOMER SERVICE' },
      description: {
        vi: 'Giao hàng đúng hẹn',
        en: 'On-time delivery',
      },
      order: 4,
      active: true,
    },
  ],
};

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[seed-strengths] MONGODB_URI chưa được set');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('[seed-strengths] đã kết nối MongoDB');

  const config = await SiteConfig.findById(SITE_CONFIG_ID);
  const current = config?.strengths;
  const hasData =
    !!current &&
    (!!current.videoUrl ||
      (current.items && current.items.length > 0) ||
      !!current.heading?.vi ||
      !!current.heading?.en);

  if (!FORCE && hasData) {
    console.log(
      '[seed-strengths] DB đã có dữ liệu Our Strengths — bỏ qua. Dùng --force để ghi đè.'
    );
    await mongoose.disconnect();
    return;
  }

  if (!config) {
    await SiteConfig.create({ _id: SITE_CONFIG_ID, strengths: STRENGTHS });
    console.log('[seed-strengths] đã tạo SiteConfig với section Our Strengths');
  } else {
    config.strengths = STRENGTHS;
    await config.save();
    console.log(
      `[seed-strengths] đã ghi Our Strengths (${STRENGTHS.items.length} mục) vào SiteConfig`
    );
  }

  await mongoose.disconnect();
  console.log('[seed-strengths] hoàn tất');
}

run().catch(async (err) => {
  console.error('[seed-strengths] lỗi:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
