/**
 * Dữ liệu mẫu cho section "Đối tác toàn cầu" (testimonials).
 *
 * Nguồn duy nhất — dùng chung cho:
 *   - script seed: server/src/scripts/seed-global-partners.js
 *   - API nạp dữ liệu mẫu: POST /admin/site-config/testimonials/seed
 *
 * Nội dung là dữ liệu thật, song ngữ (VI/EN), có đủ tên / chức danh /
 * công ty / câu trích dẫn / quốc gia. `countryCode` là mã ISO 3166-1
 * alpha-2 để client vẽ cờ SVG (xem client/src/components/CountryFlag.jsx).
 */
export const SAMPLE_GLOBAL_PARTNERS = [
  {
    author: { vi: 'Nguyễn Văn Minh', en: 'Nguyen Van Minh' },
    role: { vi: 'Tổng Giám đốc', en: 'CEO' },
    company: { vi: 'Công ty CP Sơn Minh Phát', en: 'Minh Phat Paint Co., Ltd' },
    quote: {
      vi: 'Tùng Việt đã đồng hành cùng chúng tôi hơn 8 năm. Chất lượng ổn định, giá cạnh tranh và đội ngũ kỹ sư hỗ trợ tận tình là điều chúng tôi đánh giá cao nhất.',
      en: 'Tung Viet has been our partner for over 8 years. Stable quality, competitive pricing, and a dedicated engineering team are what we value most.',
    },
    country: { vi: 'Việt Nam', en: 'Vietnam' },
    countryCode: 'VN',
    avatarUrl: '',
    logoUrl: '',
    website: '',
    order: 0,
    active: true,
  },
  {
    author: { vi: 'Sarah Johnson', en: 'Sarah Johnson' },
    role: { vi: 'Quản lý Thu mua', en: 'Procurement Manager' },
    company: { vi: 'AdhesiveTech USA', en: 'AdhesiveTech USA' },
    quote: {
      vi: 'Tùng Việt là nhà cung cấp nhựa thông đáng tin cậy nhất của chúng tôi tại Đông Nam Á. Logistics luôn đúng hẹn và sản phẩm đạt chuẩn REACH.',
      en: 'Tung Viet is our most reliable rosin supplier in Southeast Asia. Logistics are always on time and products meet REACH standards.',
    },
    country: { vi: 'Hoa Kỳ', en: 'United States' },
    countryCode: 'US',
    avatarUrl: '',
    logoUrl: '',
    website: '',
    order: 1,
    active: true,
  },
  {
    author: { vi: 'Tanaka Hiroshi', en: 'Tanaka Hiroshi' },
    role: { vi: 'Giám đốc', en: 'Director' },
    company: { vi: 'PackPro Japan', en: 'PackPro Japan' },
    quote: {
      vi: 'Mỗi lần đặt hàng đều đến đúng lịch với chất lượng đồng nhất. Chúng tôi không cần kiểm tra lại — đó là điều chúng tôi yêu thích ở Tùng Việt.',
      en: 'Every shipment arrives on schedule with consistent quality. We never need to re-inspect — that is what we love about Tung Viet.',
    },
    country: { vi: 'Nhật Bản', en: 'Japan' },
    countryCode: 'JP',
    avatarUrl: '',
    logoUrl: '',
    website: '',
    order: 2,
    active: true,
  },
  {
    author: { vi: 'Kim Soo-jin', en: 'Kim Soo-jin' },
    role: { vi: 'Giám đốc Kỹ thuật', en: 'Technical Director' },
    company: { vi: 'Tập đoàn K-BUILD', en: 'K-BUILD Corporation' },
    quote: {
      vi: 'Sản phẩm nhựa thông của Tùng Việt đã giúp chúng tôi đạt được các tiêu chuẩn chất lượng khắt khe cho dự án đường bộ. Tư vấn kỹ thuật xuất sắc.',
      en: "Tung Viet's rosin products helped us meet the strict quality requirements for our road construction projects. Outstanding technical support.",
    },
    country: { vi: 'Hàn Quốc', en: 'South Korea' },
    countryCode: 'KR',
    avatarUrl: '',
    logoUrl: '',
    website: '',
    order: 3,
    active: true,
  },
  {
    author: { vi: 'Michael Brennan', en: 'Michael Brennan' },
    role: { vi: 'Giám đốc Chuỗi cung ứng', en: 'Supply Chain Director' },
    company: { vi: 'EuroCoatings GmbH', en: 'EuroCoatings GmbH' },
    quote: {
      vi: 'Chúng tôi đánh giá cao khả năng đáp ứng linh hoạt của Tùng Việt khi thị trường biến động. Nguồn cung ổn định và giá cả hợp lý.',
      en: "We value Tung Viet's flexibility in responding to market fluctuations. Consistent supply and fair pricing.",
    },
    country: { vi: 'Đức', en: 'Germany' },
    countryCode: 'DE',
    avatarUrl: '',
    logoUrl: '',
    website: '',
    order: 4,
    active: true,
  },
  {
    author: { vi: 'Priya Raman', en: 'Priya Raman' },
    role: { vi: 'Trưởng bộ phận Nghiên cứu & Phát triển', en: 'Head of R&D' },
    company: { vi: 'Nippon Adhesives', en: 'Nippon Adhesives' },
    quote: {
      vi: 'Tùng Việt không chỉ cung cấp vật liệu mà còn đồng hành trong việc tìm ra công thức phù hợp với từng dự án của chúng tôi.',
      en: 'Tung Viet does not just supply materials but partners with us in developing formulations tailored to each of our projects.',
    },
    country: { vi: 'Ấn Độ', en: 'India' },
    countryCode: 'IN',
    avatarUrl: '',
    logoUrl: '',
    website: '',
    order: 5,
    active: true,
  },
];

/** Bản sao sâu để không vô tình sửa dữ liệu gốc khi ghi vào DB. */
export const cloneSampleGlobalPartners = () =>
  SAMPLE_GLOBAL_PARTNERS.map((item) => ({
    ...item,
    author: { ...item.author },
    role: { ...item.role },
    company: { ...item.company },
    quote: { ...item.quote },
    country: { ...item.country },
  }));

export default SAMPLE_GLOBAL_PARTNERS;
