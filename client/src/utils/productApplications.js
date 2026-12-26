import { getLocalizedField } from './i18nField';

/**
 * `Product.applications` từ server có thể mang hai shape khác nhau:
 *  - sub-document (shape hiện tại): { title, titleEn, description, descriptionEn, imageUrl, order, isActive, _id }
 *  - chuỗi thuần (dữ liệu cũ): "Ứng dụng"
 *
 * Render trực tiếp object như một React child sẽ ném lỗi
 * "Objects are not valid as a React child" và làm sập cả trang.
 * Helper này chuẩn hóa mọi shape về item đã bản địa hoá (VI/EN).
 */

/** Chuẩn hóa một ứng dụng (object hoặc chuỗi) thành item hiển thị theo ngôn ngữ. */
export const getApplicationItem = (app, lang) => {
  if (!app) return null;
  if (typeof app === 'string') {
    const title = app.trim();
    return title ? { title, description: '', imageUrl: '', order: 0 } : null;
  }
  if (typeof app !== 'object') return null;
  const title = (getLocalizedField(app, lang, 'title', 'titleEn') || '').trim();
  const description = (
    getLocalizedField(app, lang, 'description', 'descriptionEn') || ''
  ).trim();
  if (!title && !description) return null;
  return {
    title,
    description,
    imageUrl: app.imageUrl || '',
    order: app.order ?? 0,
  };
};

/**
 * Chuẩn hóa `applications` thành mảng item đã bản địa hoá.
 * Bỏ qua ứng dụng bị ẩn (isActive === false) và ứng dụng không có nhãn.
 */
export const getApplicationItems = (applications, lang) => {
  if (!Array.isArray(applications)) return [];
  return (Array.isArray(applications) ? applications : [])
    .filter((app) => app && app.isActive !== false)
    .map((app) => ({ app, item: getApplicationItem(app, lang) }))
    .filter(({ item }) => item)
    .sort((a, b) => (a.app?.order ?? 0) - (b.app?.order ?? 0))
    .map(({ item }) => item);
};

/** Danh sách nhãn (tên) đã bản địa hoá — dùng cho bảng so sánh, badge... */
export const getApplicationLabels = (applications, lang) =>
  getApplicationItems(applications, lang)
    .map((item) => item.title)
    .filter(Boolean);
