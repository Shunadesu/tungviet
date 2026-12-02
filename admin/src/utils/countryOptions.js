/**
 * Danh sách quốc gia dùng cho dropdown "Quốc gia" ở tab Đánh giá (Admin).
 *
 * `code` là mã ISO 3166-1 alpha-2 — client dùng mã này để vẽ cờ SVG
 * (xem client/src/components/CountryFlag.jsx) nên cờ luôn hiển thị đúng
 * và đồng nhất trên mọi hệ điều hành.
 */
export const COUNTRY_OPTIONS = [
  { code: 'VN', vi: 'Việt Nam', en: 'Vietnam' },
  { code: 'US', vi: 'Hoa Kỳ', en: 'United States' },
  { code: 'JP', vi: 'Nhật Bản', en: 'Japan' },
  { code: 'KR', vi: 'Hàn Quốc', en: 'South Korea' },
  { code: 'CN', vi: 'Trung Quốc', en: 'China' },
  { code: 'DE', vi: 'Đức', en: 'Germany' },
  { code: 'FR', vi: 'Pháp', en: 'France' },
  { code: 'IT', vi: 'Ý', en: 'Italy' },
  { code: 'ES', vi: 'Tây Ban Nha', en: 'Spain' },
  { code: 'PL', vi: 'Ba Lan', en: 'Poland' },
  { code: 'GB', vi: 'Anh', en: 'United Kingdom' },
  { code: 'NL', vi: 'Hà Lan', en: 'Netherlands' },
  { code: 'IN', vi: 'Ấn Độ', en: 'India' },
  { code: 'SG', vi: 'Singapore', en: 'Singapore' },
  { code: 'MY', vi: 'Malaysia', en: 'Malaysia' },
  { code: 'TH', vi: 'Thái Lan', en: 'Thailand' },
  { code: 'ID', vi: 'Indonesia', en: 'Indonesia' },
  { code: 'PH', vi: 'Philippines', en: 'Philippines' },
  { code: 'TW', vi: 'Đài Loan', en: 'Taiwan' },
  { code: 'BR', vi: 'Brazil', en: 'Brazil' },
  { code: 'CA', vi: 'Canada', en: 'Canada' },
  { code: 'AU', vi: 'Australia', en: 'Australia' },
  { code: 'RU', vi: 'Nga', en: 'Russia' },
  { code: 'TR', vi: 'Thổ Nhĩ Kỳ', en: 'Turkiye' },
  { code: 'AE', vi: 'Các Tiểu Vương Quốc Hợp Nhất', en: 'United Arab Emirates' },
];

export default COUNTRY_OPTIONS;
