/**
 * Danh sách quốc gia dùng chung cho phía server.
 *
 * Mục đích: section "Đối tác toàn cầu" lưu quốc gia dưới dạng tên hiển thị
 * song ngữ (`{ vi, en }`). Nhưng dữ liệu cũ từng lưu tên tự do (ví dụ
 * "VIỆT NAM") và tên nhập tay có thể sai chính tả, nên server cần một
 * danh sách chuẩn để:
 *   - tra cứu mã ISO 3166-1 alpha-2 từ tên (để vẽ cờ SVG ở client),
 *   - chuẩn hoá tên hiển thị về đúng dạng chuẩn khi Admin lưu.
 *
 * Nguồn danh sách dùng chung với:
 *   - admin/src/utils/countryOptions.js
 *   - client/src/components/CountryFlag.jsx
 */
export const COUNTRY_LIST = [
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

/** Bỏ dấu + viết thường để so khớp tên không phụ thuộc dấu hay hoa thường. */
const normalize = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const BY_CODE = new Map(COUNTRY_LIST.map((c) => [c.code, c]));

/** Bả tra cứu: tên VI / tên EN / mã quốc gia -> mã ISO alpha-2. */
const LOOKUP = (() => {
  const map = new Map();
  COUNTRY_LIST.forEach((c) => {
    map.set(normalize(c.code), c.code);
    map.set(normalize(c.vi), c.code);
    map.set(normalize(c.en), c.code);
  });
  // Một số tên viết tay / viết tắt thường gặp.
  [
    ['hoa ky', 'US'],
    ['my', 'US'],
    ['nhat ban', 'JP'],
    ['han quoc', 'KR'],
    ['trung quoc', 'CN'],
    ['an do', 'IN'],
    ['duc', 'DE'],
    ['phap', 'FR'],
    ['anh', 'GB'],
    ['ha lan', 'NL'],
    ['thai lan', 'TH'],
    ['dai loan', 'TW'],
    ['tho nhi ky', 'TR'],
    ['uae', 'AE'],
    ['bach dong', 'AE'],
    ['ba lan', 'PL'],
    ['tay ban nha', 'ES'],
    ['malaysia', 'MY'],
    ['philippines', 'PH'],
    ['viet nam', 'VN'],
    ['singapore', 'SG'],
    ['indonesia', 'ID'],
  ].forEach(([alias, code]) => map.set(normalize(alias), code));
  return map;
})();

/**
 * Tra cứu mã quốc gia từ tên hiển thị (VI hoặc EN) hoặc từ mã 2 chữ cái.
 * @param {string|{vi?:string,en?:string}|null} value
 * @returns {string|null} mã ISO alpha-2 hoặc null
 */
export const resolveCountryCode = (value) => {
  const raw =
    value && typeof value === 'object' ? value.vi || value.en || '' : value;
  const key = normalize(raw);
  if (!key) return null;
  if (LOOKUP.has(key)) return LOOKUP.get(key);
  if (/^[a-z]{2}$/.test(key) && BY_CODE.has(key.toUpperCase())) return key.toUpperCase();
  return null;
};

/**
 * Chuẩn hoá quốc gia về `{ code, vi, en }`.
 *
 * - Nếu truyền mã ISO hoặc tên khớp danh sách -> lấy tên chuẩn.
 * - Nếu tên lạ (không khớp danh sách) -> giữ nguyên tên người dùng nhập,
 *   `code` = null (client sẽ không vẽ cờ nhưng vẫn hiện tên quốc gia).
 *
 * @param {string|{vi?:string,en?:string}|null} value
 * @returns {{ code: string|null, vi: string, en: string }}
 */
export const resolveCountryPair = (value) => {
  const raw =
    value && typeof value === 'object' ? value.vi || value.en || '' : value;
  const text = String(raw || '').trim();
  const code = resolveCountryCode(text);
  if (code) {
    const item = BY_CODE.get(code);
    return { code, vi: item.vi, en: item.en };
  }
  return {
    code: null,
    vi: value && typeof value === 'object' ? String(value.vi || '').trim() : text,
    en: value && typeof value === 'object' ? String(value.en || '').trim() : text,
  };
};

export default COUNTRY_LIST;
