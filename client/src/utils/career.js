/**
 * Nhãn hiển thị & format dùng chung cho trang tuyển dụng (Career).
 * Giá trị enum khớp với model CareerJob ở server.
 */

export const EMPLOYMENT_LABELS = {
  'full-time': { vi: 'Toàn thời gian', en: 'Full-time' },
  'part-time': { vi: 'Bán thời gian', en: 'Part-time' },
  internship: { vi: 'Thực tập', en: 'Internship' },
  contract: { vi: 'Hợp đồng', en: 'Contract' },
};

export const WORK_MODE_LABELS = {
  onsite: { vi: 'Tại văn phòng', en: 'On-site' },
  hybrid: { vi: 'Linh hoạt', en: 'Hybrid' },
  remote: { vi: 'Từ xa', en: 'Remote' },
};

export const EXPERIENCE_LABELS = {
  intern: { vi: 'Thực tập sinh', en: 'Intern' },
  junior: { vi: 'Junior', en: 'Junior' },
  mid: { vi: 'Middle', en: 'Middle' },
  senior: { vi: 'Senior', en: 'Senior' },
  manager: { vi: 'Quản lý', en: 'Manager' },
};

export const pickLabel = (map, key, lang = 'vi') => {
  const item = map[key];
  if (!item) return key || '';
  return lang === 'en' ? item.en : item.vi;
};

export const formatDeadline = (value, lang = 'vi') => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const isExpired = (value) => {
  if (!value) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime()) && d.getTime() < Date.now();
};

const formatMoney = (amount, currency) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '';
  try {
    return new Intl.NumberFormat('vi-VN').format(n) + ` ${currency || 'VND'}`;
  } catch {
    return `${n} ${currency || 'VND'}`;
  }
};

export const formatSalary = (salary, lang = 'vi') => {
  if (!salary) return lang === 'en' ? 'Negotiable' : 'Thương lượng';
  const { min, max, currency, negotiable } = salary;
  const hasMin = min !== null && min !== undefined && min !== '';
  const hasMax = max !== null && max !== undefined && max !== '';
  if (!hasMin && !hasMax) {
    return negotiable === false
      ? lang === 'en'
        ? 'Competitive'
        : 'Cạnh tranh'
      : lang === 'en'
        ? 'Negotiable'
        : 'Thương lượng';
  }
  if (hasMin && hasMax) {
    return `${formatMoney(min, currency)} – ${formatMoney(max, currency)}`;
  }
  if (hasMin) return lang === 'en' ? `From ${formatMoney(min, currency)}` : `Từ ${formatMoney(min, currency)}`;
  return lang === 'en' ? `Up to ${formatMoney(max, currency)}` : `Tới ${formatMoney(max, currency)}`;
};
