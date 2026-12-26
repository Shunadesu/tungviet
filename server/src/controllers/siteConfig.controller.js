import mongoose from 'mongoose';
import { siteConfigService } from '../services/siteConfig.service.js';
import { uploadService } from './upload.controller.js';
import { apiResponse } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import { resolveLocale } from '../utils/i18n.js';
import { toAbsoluteUploadUrls } from '../utils/imageUrl.js';
import { logger } from '../utils/logger.js';
import { cloneSampleGlobalPartners } from '../data/globalPartners.sample.js';

const requireString = (value, field) => {
  if (typeof value !== 'string') {
    throw AppError.badRequest(`${field} phải là chuỗi`, 'INVALID_FIELD');
  }
  return value;
};

export const getPublicSiteConfig = async (req, res, next) => {
  try {
    const locale = resolveLocale(req);
    const data = await siteConfigService.getPublic(locale);
    return apiResponse.ok(res, toAbsoluteUploadUrls(data));
  } catch (err) {
    next(err);
  }
};

export const getSiteConfig = async (req, res, next) => {
  try {
    const data = await siteConfigService.getAdmin();
    return apiResponse.ok(res, toAbsoluteUploadUrls(data));
  } catch (err) {
    next(err);
  }
};

export const updateLogoByUrl = async (req, res, next) => {
  try {
    const logoUrl = requireString(req.body?.logoUrl, 'logoUrl');
    const filename = logoUrl.replace(/^\/?uploads\//, '');
    const config = await siteConfigService.updateLogo({ logoUrl, logoFilename: filename });
    return apiResponse.ok(
      res,
      toAbsoluteUploadUrls({
        logoUrl: config.logoUrl,
        logoFilename: config.logoFilename,
        updatedAt: config.updatedAt,
      }),
      'Cập nhật logo thành công'
    );
  } catch (err) {
    next(err);
  }
};

export const uploadLogo = async (req, res, next) => {
  try {
    const saved = await uploadService.save(req.file);
    const config = await siteConfigService.updateLogo({
      logoUrl: saved.url,
      logoFilename: saved.filename,
    });
    return apiResponse.ok(
      res,
      toAbsoluteUploadUrls({
        logoUrl: saved.url,
        logoFilename: saved.filename,
        updatedAt: config.updatedAt,
      }),
      'Upload logo thành công'
    );
  } catch (err) {
    next(err);
  }
};

export const clearLogo = async (req, res, next) => {
  try {
    const current = await siteConfigService.getConfig();
    if (current.logoFilename) {
      await uploadService.remove(current.logoFilename);
    }
    const config = await siteConfigService.clearLogo();
    return apiResponse.ok(
      res,
      {
        logoUrl: null,
        logoFilename: null,
        updatedAt: config.updatedAt,
      },
      'Đã xoá logo'
    );
  } catch (err) {
    next(err);
  }
};

export const clearFavicon = async (req, res, next) => {
  try {
    const current = await siteConfigService.getConfig();
    if (current.faviconFilename) {
      await uploadService.remove(current.faviconFilename);
    }
    const config = await siteConfigService.clearFavicon();
    return apiResponse.ok(
      res,
      {
        faviconUrl: null,
        faviconFilename: null,
        updatedAt: config.updatedAt,
      },
      'Đã xoá favicon'
    );
  } catch (err) {
    next(err);
  }
};

const sanitizeFooter = (body = {}) => ({
  about: typeof body.about === 'string' ? body.about.slice(0, 1000) : '',
  phone: typeof body.phone === 'string' ? body.phone.slice(0, 50) : '',
  email: typeof body.email === 'string' ? body.email.slice(0, 120) : '',
  address: typeof body.address === 'string' ? body.address.slice(0, 500) : '',
  copyright: typeof body.copyright === 'string' ? body.copyright.slice(0, 200) : '',
  logoUrl: typeof body.logoUrl === 'string' ? body.logoUrl.slice(0, 500) : '',
  mapEmbed: typeof body.mapEmbed === 'string' ? body.mapEmbed.slice(0, 2000) : '',
});

export const updateFooter = async (req, res, next) => {
  try {
    const footer = sanitizeFooter(req.body);
    const config = await siteConfigService.updateFooter(footer);
    const result = config.footer
      ? toAbsoluteUploadUrls(config.footer.toObject ? config.footer.toObject() : config.footer)
      : footer;
    return apiResponse.ok(res, result, 'Cập nhật footer thành công');
  } catch (err) {
    logger.error({ err: err.message, stack: err.stack, url: req.originalUrl, body: req.body }, 'updateFooter error');
    next(err);
  }
};

const trimText = (v, max) =>
  typeof v === 'string' ? v.slice(0, max) : '';
const sanitizeLinkUrl = (v) => {
  const url = trimText(v, 500).trim();
  if (!url) return '';
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  if (/^https?:\/\//i.test(url)) return url;
  if (/^(mailto:|tel:)/i.test(url)) return url;
  return '';
};
const localePair = (v, max) => ({
  vi: trimText(v?.vi, max),
  en: trimText(v?.en, max),
});

const VARIANTS = ['fullscreen', 'split', 'compact'];
const THEMES = ['light', 'dark', 'auto'];
const HEIGHTS = ['fullscreen', 'large', 'medium'];
const ANIMATIONS = ['fade-up', 'fade', 'slide'];
const CTA_STYLES = ['solid', 'outline', 'ghost'];

const sanitizeCTA = (body = {}) => {
  if (!body || typeof body !== 'object') return null;
  const label = localePair(body.label, 80);
  // CTA chỉ giữ khi có label và href hợp lệ
  if (!label.vi && !label.en) return null;
  const href = trimText(body.href, 500);
  if (!href) return null;
  const style = CTA_STYLES.includes(body.style) ? body.style : 'solid';
  return { label, href, style };
};

const sanitizeSlide = (body = {}) => {
  const imageUrl = trimText(body.imageUrl, 500);
  if (!imageUrl) {
    throw AppError.badRequest('imageUrl là bắt buộc', 'INVALID_FIELD');
  }
  let order = Number(body.order);
  if (!Number.isFinite(order)) order = 0;
  const active = body.active === false ? false : Boolean(body.active !== false);
  const variant = VARIANTS.includes(body.variant) ? body.variant : 'fullscreen';
  const theme = THEMES.includes(body.theme) ? body.theme : 'auto';
  const height = HEIGHTS.includes(body.height) ? body.height : 'fullscreen';
  const animationPreset = ANIMATIONS.includes(body.animationPreset) ? body.animationPreset : 'fade-up';
  let overlay = Number(body.backgroundOverlay);
  if (!Number.isFinite(overlay)) overlay = 50;
  overlay = Math.max(0, Math.min(100, overlay));
  const scrollHint = body.scrollHint === false ? false : Boolean(body.scrollHint !== false);

  return {
    imageUrl,
    title: localePair(body.title, 200),
    description: localePair(body.description, 500),
    order,
    active,
    variant,
    eyebrow: localePair(body.eyebrow, 80),
    ctaPrimary: sanitizeCTA(body.ctaPrimary),
    ctaSecondary: sanitizeCTA(body.ctaSecondary),
    theme,
    scrollHint,
    height,
    animationPreset,
    backgroundOverlay: overlay,
  };
};

export const addHeroSlide = async (req, res, next) => {
  try {
    const slide = sanitizeSlide(req.body);
    const config = await siteConfigService.addHeroSlide(slide);
    const created = config.heroSlides[config.heroSlides.length - 1];
    return apiResponse.created(res, toAbsoluteUploadUrls(created), 'Thêm slide thành công');
  } catch (err) {
    next(err);
  }
};

export const updateHeroSlide = async (req, res, next) => {
  try {
    const { slideId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(slideId)) {
      throw AppError.badRequest('slideId không hợp lệ', 'INVALID_ID');
    }
    const update = sanitizeSlide(req.body);
    const config = await siteConfigService.updateHeroSlide(slideId, update);
    const updated = (config.heroSlides || []).find(
      (s) => String(s._id) === String(slideId)
    );
    return apiResponse.ok(res, toAbsoluteUploadUrls(updated), 'Cập nhật slide thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteHeroSlide = async (req, res, next) => {
  try {
    const { slideId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(slideId)) {
      throw AppError.badRequest('slideId không hợp lệ', 'INVALID_ID');
    }
    const config = await siteConfigService.deleteHeroSlide(slideId);
    return apiResponse.ok(res, toAbsoluteUploadUrls(config.heroSlides), 'Xoá slide thành công');
  } catch (err) {
    next(err);
  }
};

export const reorderHeroSlides = async (req, res, next) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : [];
    if (!order.every((id) => mongoose.Types.ObjectId.isValid(id))) {
      throw AppError.badRequest('order phải là mảng slideId hợp lệ', 'INVALID_FIELD');
    }
    const config = await siteConfigService.reorderHeroSlides(order);
    return apiResponse.ok(res, toAbsoluteUploadUrls(config.heroSlides), 'Sắp xếp slide thành công');
  } catch (err) {
    next(err);
  }
};

/* ── Ảnh hero trang Sản phẩm ──────────────────────────────────────────── */

const sanitizeProductsHeroImage = (body = {}) => {
  const imageUrl = trimText(body.imageUrl, 500).trim();
  if (!imageUrl) {
    throw AppError.badRequest('imageUrl là bắt buộc', 'INVALID_FIELD');
  }
  if (!/^https?:\/\//i.test(imageUrl) && !imageUrl.startsWith('/uploads/')) {
    throw AppError.badRequest('imageUrl phải là URL http(s) hoặc đường dẫn /uploads/', 'INVALID_FIELD');
  }
  return {
    imageUrl,
    alt: trimText(body.alt, 200),
    active: body.active === false ? false : true,
  };
};

export const getProductsHeroImages = async (req, res, next) => {
  try {
    const items = await siteConfigService.getProductsHeroImages();
    return apiResponse.ok(res, toAbsoluteUploadUrls(items));
  } catch (err) {
    next(err);
  }
};

export const addProductsHeroImage = async (req, res, next) => {
  try {
    const payload = sanitizeProductsHeroImage(req.body || {});
    const created = await siteConfigService.addProductsHeroImage(payload);
    return apiResponse.created(res, toAbsoluteUploadUrls(created), 'Thêm ảnh hero thành công');
  } catch (err) {
    next(err);
  }
};

export const updateProductsHeroImage = async (req, res, next) => {
  try {
    const payload = sanitizeProductsHeroImage(req.body || {});
    const updated = await siteConfigService.updateProductsHeroImage(req.params.id, payload);
    if (!updated) throw AppError.notFound('Không tìm thấy ảnh hero');
    return apiResponse.ok(res, toAbsoluteUploadUrls(updated), 'Cập nhật ảnh hero thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteProductsHeroImage = async (req, res, next) => {
  try {
    const removed = await siteConfigService.removeProductsHeroImage(req.params.id);
    if (!removed) throw AppError.notFound('Không tìm thấy ảnh hero');
    return apiResponse.ok(res, null, 'Xoá ảnh hero thành công');
  } catch (err) {
    next(err);
  }
};

const sanitizeAboutSlide = (body = {}) => {
  const trimText = (v, max) =>
    typeof v === 'string' ? v.slice(0, max) : '';
  const localePair = (v, max) => ({
    vi: trimText(v?.vi, max),
    en: trimText(v?.en, max),
  });
  const imageUrl = trimText(body.imageUrl, 500);
  if (!imageUrl) {
    throw AppError.badRequest('imageUrl là bắt buộc', 'INVALID_FIELD');
  }
  let order = Number(body.order);
  if (!Number.isFinite(order)) order = 0;
  const active = body.active === false ? false : Boolean(body.active !== false);
  return {
    imageUrl,
    title: localePair(body.title, 200),
    subtitle: localePair(body.subtitle, 300),
    order,
    active,
  };
};

export const addAboutSlide = async (req, res, next) => {
  try {
    const slide = sanitizeAboutSlide(req.body);
    const config = await siteConfigService.addAboutSlide(slide);
    const created = config.aboutSlides[config.aboutSlides.length - 1];
    return apiResponse.created(res, toAbsoluteUploadUrls(created), 'Thêm slide thành công');
  } catch (err) {
    next(err);
  }
};

export const updateAboutSlide = async (req, res, next) => {
  try {
    const { slideId } = req.params;
    const update = sanitizeAboutSlide(req.body);
    const config = await siteConfigService.updateAboutSlide(slideId, update);
    const updated = (config.aboutSlides || []).find(
      (s) => String(s._id) === String(slideId)
    );
    return apiResponse.ok(res, toAbsoluteUploadUrls(updated), 'Cập nhật slide thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteAboutSlide = async (req, res, next) => {
  try {
    const { slideId } = req.params;
    const config = await siteConfigService.deleteAboutSlide(slideId);
    return apiResponse.ok(res, toAbsoluteUploadUrls(config.aboutSlides), 'Xoá slide thành công');
  } catch (err) {
    next(err);
  }
};

export const reorderAboutSlides = async (req, res, next) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : [];
    const config = await siteConfigService.reorderAboutSlides(order);
    return apiResponse.ok(res, toAbsoluteUploadUrls(config.aboutSlides), 'Sắp xếp slide thành công');
  } catch (err) {
    next(err);
  }
};

export const updateAbout = async (req, res, next) => {
  try {
    const body = req.body || {};
    const payload = {};
    if (body.intro !== undefined) {
      payload.intro = {
        vi: typeof body.intro?.vi === 'string' ? body.intro.vi : '',
        en: typeof body.intro?.en === 'string' ? body.intro.en : '',
      };
    }
    if (body.history !== undefined) {
      payload.history = {
        vi: typeof body.history?.vi === 'string' ? body.history.vi : '',
        en: typeof body.history?.en === 'string' ? body.history.en : '',
      };
    }
    if (body.foundedYear !== undefined) {
      payload.foundedYear = typeof body.foundedYear === 'number' ? body.foundedYear : null;
    }
    if (body.company !== undefined) {
      const company = body.company || {};
      const pickText = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
      payload.company = {
        eyebrow: {
          vi: pickText(company.eyebrow?.vi, 200),
          en: pickText(company.eyebrow?.en, 200),
        },
        title: {
          vi: pickText(company.title?.vi, 200),
          en: pickText(company.title?.en, 200),
        },
        paragraphs: (Array.isArray(company.paragraphs) ? company.paragraphs : [])
          .map((p) => ({
            vi: pickText(p?.vi, 2000),
            en: pickText(p?.en, 2000),
          }))
          .filter((p) => p.vi || p.en),
        imageUrl: pickText(company.imageUrl, 500),
        image2Url: pickText(company.image2Url, 500),
      };
    }
    if (body.fields !== undefined) {
      const fields = body.fields || {};
      const pickText = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
      const pickPair = (value, max) => ({
        vi: pickText(value?.vi, max),
        en: pickText(value?.en, max),
      });
      payload.fields = {
        title: pickPair(fields.title, 200),
        items: (Array.isArray(fields.items) ? fields.items : [])
          .slice(0, 3)
          .map((item) => ({
            title: pickPair(item?.title, 200),
            subtitle: pickPair(item?.subtitle, 200),
            description: pickPair(item?.description, 2000),
            imageUrl: pickText(item?.imageUrl, 500),
          })),
      };
    }
    const config = await siteConfigService.updateAbout(payload);
    return apiResponse.ok(res, toAbsoluteUploadUrls(config.about), 'Cập nhật thông tin thành công');
  } catch (err) {
    next(err);
  }
};

export const updateFastFacts = async (req, res, next) => {
  try {
    const facts = Array.isArray(req.body) ? req.body : [];
    const config = await siteConfigService.updateFastFacts(facts);
    return apiResponse.ok(res, config.fastFacts, 'Cập nhật fast facts thành công');
  } catch (err) {
    next(err);
  }
};

export const updateCoreValues = async (req, res, next) => {
  try {
    const values = Array.isArray(req.body) ? req.body : [];
    const config = await siteConfigService.updateCoreValues(values);
    return apiResponse.ok(res, config.coreValues, 'Cập nhật core values thành công');
  } catch (err) {
    next(err);
  }
};

export const updateSeo = async (req, res, next) => {
  try {
    const body = req.body || {};
    const seo = {
      defaultTitle: typeof body.defaultTitle === 'string' ? body.defaultTitle.slice(0, 200) : '',
      defaultDescription: typeof body.defaultDescription === 'string' ? body.defaultDescription.slice(0, 500) : '',
      defaultKeywords: typeof body.defaultKeywords === 'string' ? body.defaultKeywords.slice(0, 500) : '',
      ogImage: typeof body.ogImage === 'string' ? body.ogImage.slice(0, 500) : '',
      siteUrl: typeof body.siteUrl === 'string' ? body.siteUrl.slice(0, 300) : '',
    };
    const config = await siteConfigService.updateSeo(seo);
    return apiResponse.ok(res, config.seo, 'Cap nhat SEO thanh cong');
  } catch (err) {
    next(err);
  }
};

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;
const MAX_THEMES = 20;
const APPEARANCE_FONTS = [
  'inter',
  'beVietnamPro',
  'manrope',
  'plusJakartaSans',
  'poppins',
];

const sanitizeHex = (value, fallback) =>
  typeof value === 'string' && HEX_COLOR.test(value.trim())
    ? value.trim().toUpperCase()
    : fallback;

export const updateAppearance = async (req, res, next) => {
  try {
    const body = req.body || {};
    const rawThemes = Array.isArray(body.themes) ? body.themes.slice(0, MAX_THEMES) : [];
    const themes = rawThemes
      .filter((t) => t && typeof t === 'object')
      .map((t, idx) => ({
        id:
          typeof t.id === 'string' && t.id.trim()
            ? t.id.trim().slice(0, 60)
            : `theme-${idx + 1}`,
        name:
          typeof t.name === 'string' && t.name.trim()
            ? t.name.trim().slice(0, 60)
            : `Theme ${idx + 1}`,
        primary: sanitizeHex(t.primary, '#145237'),
        primaryLight: sanitizeHex(t.primaryLight, '#1F6B47'),
        primaryDark: sanitizeHex(t.primaryDark, '#0C3523'),
        accent: sanitizeHex(t.accent, '#E07A1F'),
        accentLight: sanitizeHex(t.accentLight, '#F0A55A'),
      }))
      // Không cho trùng id, vì activeThemeId chọn theo id.
      .filter((t, idx, arr) => arr.findIndex((x) => x.id === t.id) === idx);

    const activeThemeId =
      typeof body.activeThemeId === 'string' &&
      themes.some((t) => t.id === body.activeThemeId)
        ? body.activeThemeId
        : themes[0]?.id || '';

    const fontFamily = APPEARANCE_FONTS.includes(body.fontFamily)
      ? body.fontFamily
      : 'inter';

    const config = await siteConfigService.updateAppearance({
      themes,
      activeThemeId,
      fontFamily,
    });
    return apiResponse.ok(res, config.appearance, 'Cap nhat giao dien thanh cong');
  } catch (err) {
    next(err);
  }
};

export const uploadFavicon = async (req, res, next) => {
  try {
    const saved = await uploadService.save(req.file);
    const config = await siteConfigService.updateFavicon({
      faviconUrl: saved.url,
      faviconFilename: saved.filename,
    });
    return apiResponse.ok(
      res,
      {
        faviconUrl: config.faviconUrl,
        faviconFilename: config.faviconFilename,
      },
      'Upload favicon thanh cong'
    );
  } catch (err) {
    next(err);
  }
};

export const updateFloatingContacts = async (req, res, next) => {
  try {
    const rawContacts = Array.isArray(req.body) ? req.body : [];
    const contacts = rawContacts.map((item, index) => {
      const normalized = {
        icon: typeof item?.icon === 'string' && item.icon.trim() ? item.icon.trim() : 'FiPhone',
        url: typeof item?.url === 'string' ? item.url : '',
        label: typeof item?.label === 'string' ? item.label : '',
        active: item?.active !== false,
        order: typeof item?.order === 'number' ? item.order : index,
      };
      if (item && item._id) {
        const raw = item._id;
        if (typeof raw === 'string') normalized._id = raw;
        else if (typeof raw === 'object' && typeof raw.toHexString === 'function') normalized._id = raw.toHexString();
        else if (typeof raw === 'object' && raw._id) normalized._id = String(raw._id);
        else normalized._id = String(raw);
      }
      return normalized;
    });
    const config = await siteConfigService.updateFloatingContacts(contacts);
    return apiResponse.ok(res, config.floatingContacts, 'Cap nhat thanh cong');
  } catch (err) {
    next(err);
  }
};

const sanitizeCertificate = (body = {}) => ({
  name: localePair(body.name, 200),
  description: localePair(body.description, 500),
  imageUrl: trimText(body.imageUrl, 500),
  externalUrl: trimText(body.externalUrl, 500),
  order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
  active: body.active === false ? false : true,
});

export const updateCertificates = async (req, res, next) => {
  try {
    const list = Array.isArray(req.body) ? req.body : [];
    const sanitized = list.map((item, idx) => ({
      ...sanitizeCertificate(item),
      order: Number.isFinite(Number(item?.order)) ? Number(item.order) : idx,
    }));
    const config = await siteConfigService.updateCertificates(sanitized);
    return apiResponse.ok(res, config.certificates, 'Cập nhật chứng nhận thành công');
  } catch (err) {
    next(err);
  }
};

const sanitizeEcovadis = (body = {}) => ({
  eyebrow: localePair(body.eyebrow, 200),
  title: localePair(body.title, 200),
  subtitle: localePair(body.subtitle, 500),
  imageUrl: trimText(body.imageUrl, 500),
  badgeLabel: trimText(body.badgeLabel, 120),
  link1Label: localePair(body.link1Label, 120),
  link1Href: trimText(body.link1Href, 500),
  link2Label: localePair(body.link2Label, 120),
  link2Href: trimText(body.link2Href, 500),
  active: body.active === false ? false : true,
});

export const updateEcovadis = async (req, res, next) => {
  try {
    const payload = sanitizeEcovadis(req.body || {});
    const config = await siteConfigService.updateEcovadis(payload);
    return apiResponse.ok(res, config.ecovadis, 'Cập nhật nội dung EcoVadis thành công');
  } catch (err) {
    next(err);
  }
};

const sanitizeTestimonial = (body = {}) => ({
  author: localePair(body.author, 120),
  role: localePair(body.role, 120),
  company: localePair(body.company, 200),
  quote: localePair(body.quote, 1000),
  country: localePair(body.country, 80),
  avatarUrl: trimText(body.avatarUrl, 500),
  order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
  active: body.active === false ? false : true,
});

export const updateTestimonials = async (req, res, next) => {
  try {
    const list = Array.isArray(req.body) ? req.body : [];
    const sanitized = list.map((item, idx) => ({
      ...sanitizeTestimonial(item),
      order: Number.isFinite(Number(item?.order)) ? Number(item.order) : idx,
    }));
    const config = await siteConfigService.updateTestimonials(sanitized);
    return apiResponse.ok(res, config.testimonials, 'Cập nhật đánh giá thành công');
  } catch (err) {
    next(err);
  }
};

/** Lấy danh sách testimonial (dạng song ngữ, dùng cho trang quản trị Admin). */
export const getTestimonials = async (req, res, next) => {
  try {
    const items = await siteConfigService.getTestimonials();
    return apiResponse.ok(res, items);
  } catch (err) {
    next(err);
  }
};

/** Thêm một testimonial mới. */
export const addTestimonial = async (req, res, next) => {
  try {
    const payload = sanitizeTestimonial(req.body || {});
    // `order` do server quyết định (luôn thêm vào cuối).
    delete payload.order;
    const created = await siteConfigService.addTestimonial(payload);
    return apiResponse.ok(res, created, 'Thêm đánh giá thành công');
  } catch (err) {
    next(err);
  }
};

/** Cập nhật một testimonial theo id. */
export const updateTestimonialById = async (req, res, next) => {
  try {
    const payload = sanitizeTestimonial(req.body || {});
    delete payload.order;
    const updated = await siteConfigService.updateTestimonial(req.params.id, payload);
    if (!updated) {
      throw AppError.notFound('Không tìm thấy đánh giá');
    }
    return apiResponse.ok(res, updated, 'Cập nhật đánh giá thành công');
  } catch (err) {
    next(err);
  }
};

/** Xoá một testimonial theo id. */
export const deleteTestimonial = async (req, res, next) => {
  try {
    const removed = await siteConfigService.removeTestimonial(req.params.id);
    if (!removed) {
      throw AppError.notFound('Không tìm thấy đánh giá');
    }
    return apiResponse.ok(res, null, 'Xoá đánh giá thành công');
  } catch (err) {
    next(err);
  }
};

/**
 * Nạp dữ liệu mẫu cho section "Đối tác toàn cầu".
 * body: { mode?: 'append' | 'replace' } — mặc định 'append'.
 */
export const seedTestimonials = async (req, res, next) => {
  try {
    const mode = req.body?.mode === 'replace' ? 'replace' : 'append';
    const samples = cloneSampleGlobalPartners().map((item, idx) => ({
      ...sanitizeTestimonial(item),
      order: idx,
    }));
    const result = await siteConfigService.seedTestimonials(samples, mode);
    return apiResponse.ok(
      res,
      result,
      mode === 'replace'
        ? `Đã thay thế danh sách bằng ${result.added} đối tác mẫu`
        : `Đã thêm ${result.added} đối tác mẫu`,
    );
  } catch (err) {
    next(err);
  }
};

/** Đặt lại thứ tự hiển thị (body: { order: [id1, id2, ...] }). */
export const reorderTestimonials = async (req, res, next) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : [];
    const items = await siteConfigService.reorderTestimonials(order);
    return apiResponse.ok(res, items, 'Cập nhật thứ tự thành công');
  } catch (err) {
    next(err);
  }
};

const sanitizeStrengthsItem = (body = {}, idx = 0) => ({
  title: localePair(body.title, 200),
  description: localePair(body.description, 300),
  order: Number.isFinite(Number(body.order)) ? Number(body.order) : idx,
  active: body.active === false ? false : true,
});

const VIDEO_KINDS = ['youtube', 'upload'];

const YOUTUBE_URL_RE =
  /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?|shorts\/|embed\/|live\/)|youtu\.be\/)/i;

const sanitizeVideoUrl = (value) => {
  const url = trimText(value, 1000).trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/uploads/')) return url;
  return '';
};

const sanitizeStrengths = (body = {}) => {
  const videoKind = VIDEO_KINDS.includes(body.videoKind) ? body.videoKind : 'youtube';
  const videoUrl = sanitizeVideoUrl(body.videoUrl);

  // Link nhúng YouTube phải đúng host khi admin chọn nguồn YouTube.
  if (videoKind === 'youtube' && videoUrl && !YOUTUBE_URL_RE.test(videoUrl)) {
    throw AppError.badRequest(
      'Link video phải là URL YouTube (watch, youtu.be, shorts, embed)',
      'INVALID_VIDEO_URL'
    );
  }

  return {
    title: localePair(body.title, 200),
    heading: localePair(body.heading, 200),
    videoUrl,
    videoKind,
    items: (Array.isArray(body.items) ? body.items : []).map((item, idx) => ({
      ...sanitizeStrengthsItem(item, idx),
      order: Number.isFinite(Number(item?.order)) ? Number(item.order) : idx,
    })),
  };
};

export const updateStrengths = async (req, res, next) => {
  try {
    const payload = sanitizeStrengths(req.body || {});
    const config = await siteConfigService.updateStrengths(payload);
    return apiResponse.ok(res, toAbsoluteUploadUrls(config.strengths), 'Cập nhật Our Strengths thành công');
  } catch (err) {
    next(err);
  }
};

/* ── Widely used in ─────────────────────────────────────────────────────── */

const sanitizeWidelyUsedItem = (body = {}) => ({
  imageUrl: trimText(body.imageUrl, 500),
  linkUrl: sanitizeLinkUrl(body.linkUrl),
  title: localePair(body.title, 200),
  description: localePair(body.description, 300),
  active: body.active === false ? false : true,
});

export const getWidelyUsed = async (req, res, next) => {
  try {
    const items = await siteConfigService.getWidelyUsed();
    return apiResponse.ok(res, items);
  } catch (err) {
    next(err);
  }
};

export const addWidelyUsed = async (req, res, next) => {
  try {
    const payload = sanitizeWidelyUsedItem(req.body || {});
    const created = await siteConfigService.addWidelyUsed(payload);
    return apiResponse.ok(res, created, 'Thêm mục thành công');
  } catch (err) {
    next(err);
  }
};

export const updateWidelyUsedById = async (req, res, next) => {
  try {
    const payload = sanitizeWidelyUsedItem(req.body || {});
    const updated = await siteConfigService.updateWidelyUsed(req.params.id, payload);
    if (!updated) {
      throw AppError.notFound('Không tìm thấy mục');
    }
    return apiResponse.ok(res, updated, 'Cập nhật thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteWidelyUsed = async (req, res, next) => {
  try {
    const removed = await siteConfigService.removeWidelyUsed(req.params.id);
    if (!removed) {
      throw AppError.notFound('Không tìm thấy mục');
    }
    return apiResponse.ok(res, null, 'Xoá thành công');
  } catch (err) {
    next(err);
  }
};

/** Thao tác hàng loạt: { ids, action: 'delete' | 'toggleActive', isActive }. */
export const bulkWidelyUsed = async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.map(String).filter(Boolean)
      : [];
    if (ids.length === 0) {
      throw AppError.badRequest('ids phải là mảng không rỗng', 'INVALID_FIELD');
    }
    const action = req.body?.action;
    if (action === 'delete') {
      const result = await siteConfigService.removeManyWidelyUsed(ids);
      return apiResponse.ok(res, result, `Đã xoá ${result.removed} mục`);
    }
    if (action === 'toggleActive') {
      const result = await siteConfigService.setActiveWidelyUsed(
        ids,
        req.body?.isActive === true
      );
      return apiResponse.ok(res, result, 'Cập nhật trạng thái thành công');
    }
    throw AppError.badRequest(`Unsupported bulk action: ${action}`, 'INVALID_FIELD');
  } catch (err) {
    next(err);
  }
};

export const reorderWidelyUsed = async (req, res, next) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : [];
    const items = await siteConfigService.reorderWidelyUsed(order);
    return apiResponse.ok(res, items, 'Cập nhật thứ tự thành công');
  } catch (err) {
    next(err);
  }
};

/* ── Why choose Tung Viet ──────────────────────────────────────────────── */

const sanitizeWhyChooseItem = (body = {}) => ({
  imageUrl: trimText(body.imageUrl, 500),
  title: localePair(body.title, 200),
  description: localePair(body.description, 300),
  active: body.active === false ? false : true,
});

export const getWhyChoose = async (req, res, next) => {
  try {
    const items = await siteConfigService.getWhyChoose();
    return apiResponse.ok(res, items);
  } catch (err) {
    next(err);
  }
};

export const addWhyChoose = async (req, res, next) => {
  try {
    const payload = sanitizeWhyChooseItem(req.body || {});
    const created = await siteConfigService.addWhyChoose(payload);
    return apiResponse.ok(res, created, 'Thêm mục thành công');
  } catch (err) {
    next(err);
  }
};

export const updateWhyChooseById = async (req, res, next) => {
  try {
    const payload = sanitizeWhyChooseItem(req.body || {});
    const updated = await siteConfigService.updateWhyChoose(req.params.id, payload);
    if (!updated) {
      throw AppError.notFound('Không tìm thấy mục');
    }
    return apiResponse.ok(res, updated, 'Cập nhật thành công');
  } catch (err) {
    next(err);
  }
};

export const deleteWhyChoose = async (req, res, next) => {
  try {
    const removed = await siteConfigService.removeWhyChoose(req.params.id);
    if (!removed) {
      throw AppError.notFound('Không tìm thấy mục');
    }
    return apiResponse.ok(res, null, 'Xoá thành công');
  } catch (err) {
    next(err);
  }
};

/** Thao tác hàng loạt: { ids, action: 'delete' | 'toggleActive', isActive }. */
export const bulkWhyChoose = async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.map(String).filter(Boolean)
      : [];
    if (ids.length === 0) {
      throw AppError.badRequest('ids phải là mảng không rỗng', 'INVALID_FIELD');
    }
    const action = req.body?.action;
    if (action === 'delete') {
      const result = await siteConfigService.removeManyWhyChoose(ids);
      return apiResponse.ok(res, result, `Đã xoá ${result.removed} mục`);
    }
    if (action === 'toggleActive') {
      const result = await siteConfigService.setActiveWhyChoose(
        ids,
        req.body?.isActive === true
      );
      return apiResponse.ok(res, result, 'Cập nhật trạng thái thành công');
    }
    throw AppError.badRequest(`Unsupported bulk action: ${action}`, 'INVALID_FIELD');
  } catch (err) {
    next(err);
  }
};

export const reorderWhyChoose = async (req, res, next) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : [];
    const items = await siteConfigService.reorderWhyChoose(order);
    return apiResponse.ok(res, items, 'Cập nhật thứ tự thành công');
  } catch (err) {
    next(err);
  }
};

/* ── Career at Tung Viet ───────────────────────────────────────────────── */

const sanitizeCareer = (body = {}) => ({
  imageUrl: trimText(body.imageUrl, 500),
  heading: localePair(body.heading, 200),
  subtitle: localePair(body.subtitle, 500),
  ctaLabel: localePair(body.ctaLabel, 80),
  ctaHref: trimText(body.ctaHref, 500) || '/career',
  active: body.active === false ? false : true,
});

export const updateCareer = async (req, res, next) => {
  try {
    const payload = sanitizeCareer(req.body || {});
    const config = await siteConfigService.updateCareer(payload);
    return apiResponse.ok(
      res,
      toAbsoluteUploadUrls(config.career),
      'Cập nhật section Career thành công'
    );
  } catch (err) {
    next(err);
  }
};

const HOME_SECTION_KEYS = [
  'hero', 'strengths', 'whyUs', 'process', 'featuredProducts', 'newProducts', 'popularProducts',
  'markets', 'industries', 'fastFacts', 'coreValues', 'certificates', 'testimonials',
  'blog', 'partners', 'members', 'quoteSection', 'locations', 'ecovadis', 'widelyUsed',
  'whyChoose', 'career',
];

const sanitizeHomeSection = (body = {}) => {
  const key = HOME_SECTION_KEYS.includes(body.key) ? body.key : null;
  return {
    key,
    enabled: body.enabled === false ? false : true,
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    title: localePair(body.title, 200),
    subtitle: localePair(body.subtitle, 500),
    limit: Number.isFinite(Number(body.limit)) ? Math.max(0, Number(body.limit)) : 0,
  };
};

export const updateHomeSections = async (req, res, next) => {
  try {
    const list = Array.isArray(req.body) ? req.body : [];
    const sanitized = list
      .map((item) => sanitizeHomeSection(item))
      .filter((s) => s.key);
    const config = await siteConfigService.updateHomeSections(sanitized);
    return apiResponse.ok(res, config.homeSections, 'Cập nhật home sections thành công');
  } catch (err) {
    next(err);
  }
};