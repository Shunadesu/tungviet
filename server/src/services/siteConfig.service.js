import SiteConfig, { SITE_CONFIG_ID } from '../models/SiteConfig.js';
import { cacheStore, invalidatePublicCache, invalidateHomeCache } from '../utils/cache.js';
import { localizeTestimonial } from '../utils/publicLocalize.js';

const PUBLIC_KEY = (locale) => `public:site-config:${locale}`;

const localizeSlide = (slide, locale) => {
  if (!slide) return slide;
  const pick = (field) => {
    const vi = slide?.[field]?.vi;
    const en = slide?.[field]?.en;
    if (locale === 'en') {
      return en && String(en).trim() ? en : vi || '';
    }
    return vi || '';
  };
  // CTA giữ nguyên cấu trúc { vi, en } vì client tự chọn theo locale.
  const pickCta = (cta) => {
    if (!cta) return null;
    return {
      label: {
        vi: cta?.label?.vi || '',
        en: cta?.label?.en || '',
      },
      href: cta?.href || '',
      style: cta?.style || 'solid',
    };
  };
  return {
    _id: slide._id,
    imageUrl: slide.imageUrl || '',
    title: pick('title'),
    description: pick('description'),
    eyebrow: {
      vi: slide?.eyebrow?.vi || '',
      en: slide?.eyebrow?.en || '',
    },
    ctaPrimary: pickCta(slide.ctaPrimary),
    ctaSecondary: pickCta(slide.ctaSecondary),
    variant: slide.variant || 'fullscreen',
    theme: slide.theme || 'auto',
    height: slide.height || 'fullscreen',
    animationPreset: slide.animationPreset || 'fade-up',
    backgroundOverlay:
      typeof slide.backgroundOverlay === 'number' ? slide.backgroundOverlay : 50,
    scrollHint: slide.scrollHint !== false,
    order: typeof slide.order === 'number' ? slide.order : 0,
    active: slide.active !== false,
  };
};

const localizeAboutSlide = (slide, locale) => {
  if (!slide) return slide;
  const pick = (field) => {
    const vi = slide?.[field]?.vi;
    const en = slide?.[field]?.en;
    if (locale === 'en') {
      return en && String(en).trim() ? en : vi || '';
    }
    return vi || '';
  };
  return {
    _id: slide._id,
    imageUrl: slide.imageUrl || '',
    title: pick('title'),
    subtitle: pick('subtitle'),
    order: typeof slide.order === 'number' ? slide.order : 0,
    active: slide.active !== false,
  };
};

const localizeFastFact = (fact, locale) => {
  if (!fact) return fact;
  const vi = fact.label?.vi || '';
  const en = fact.label?.en || '';
  const suffixVi = fact.suffix?.vi || '';
  const suffixEn = fact.suffix?.en || '';
  return {
    _id: fact._id,
    label: locale === 'en' && en.trim() ? en : vi,
    value: typeof fact.value === 'number' ? fact.value : 0,
    suffix: locale === 'en' && suffixEn.trim() ? suffixEn : suffixVi,
  };
};

const localizeCoreValue = (val, locale) => {
  if (!val) return val;
  const vi = val.title?.vi || '';
  const en = val.title?.en || '';
  const descVi = val.description?.vi || '';
  const descEn = val.description?.en || '';
  return {
    _id: val._id,
    icon: val.icon || 'FiAward',
    title: locale === 'en' && en.trim() ? en : vi,
    description: locale === 'en' && descEn.trim() ? descEn : descVi,
  };
};

const localizeAboutCompany = (company, locale) => {
  if (!company) return null;
  const pick = (field) => {
    const vi = company?.[field]?.vi || '';
    const en = company?.[field]?.en || '';
    return locale === 'en' && String(en).trim() ? en : vi || en || '';
  };
  const paragraphs = (company.paragraphs || [])
    .map((p) => (locale === 'en' ? p?.en || p?.vi || '' : p?.vi || p?.en || ''))
    .map((t) => String(t || '').trim())
    .filter(Boolean);
  return {
    eyebrow: pick('eyebrow'),
    title: pick('title'),
    paragraphs,
    imageUrl: company.imageUrl || '',
    image2Url: company.image2Url || '',
  };
};

const localizeAboutFields = (fields, locale) => {
  if (!fields) return null;
  const pick = (obj, field) => {
    const vi = obj?.[field]?.vi || '';
    const en = obj?.[field]?.en || '';
    return locale === 'en' && String(en).trim() ? en : vi || en || '';
  };
  const items = (fields.items || [])
    .map((item) => ({
      title: pick(item, 'title'),
      subtitle: pick(item, 'subtitle'),
      description: pick(item, 'description'),
      imageUrl: item.imageUrl || '',
    }))
    .filter((item) => item.title || item.description || item.imageUrl);
  return {
    title: pick(fields, 'title'),
    items,
  };
};

const localizeAbout = (about, locale) => {
  if (!about) return about;
  const vi = about.intro?.vi || '';
  const en = about.intro?.en || '';
  const histVi = about.history?.vi || '';
  const histEn = about.history?.en || '';
  return {
    intro: locale === 'en' && en.trim() ? en : vi,
    history: locale === 'en' && histEn.trim() ? histEn : histVi,
    foundedYear: about.foundedYear || null,
    company: about.company ? localizeAboutCompany(about.company, locale) : null,
    fields: about.fields ? localizeAboutFields(about.fields, locale) : null,
  };
};

const localizeCertificate = (c, locale) => {  if (!c) return c;
  const pick = (field) => {
    const vi = c?.[field]?.vi || '';
    const en = c?.[field]?.en || '';
    return locale === 'en' && en.trim() ? en : vi;
  };
  return {
    _id: c._id,
    name: pick('name'),
    description: pick('description'),
    imageUrl: c.imageUrl || '',
    externalUrl: c.externalUrl || '',
    order: typeof c.order === 'number' ? c.order : 0,
    active: c.active !== false,
  };
};

const localizeWidelyUsed = (item, locale) => {
  if (!item) return item;
  const pick = (field) => {
    const vi = item?.[field]?.vi || '';
    const en = item?.[field]?.en || '';
    return locale === 'en' && String(en).trim() ? en : vi || en || '';
  };
  return {
    _id: item._id,
    imageUrl: item.imageUrl || '',
    linkUrl: item.linkUrl || '',
    title: pick('title'),
    description: pick('description'),
    order: typeof item.order === 'number' ? item.order : 0,
  };
};

const localizeWhyChoose = (item, locale) => {
  if (!item) return item;
  const pick = (field) => {
    const vi = item?.[field]?.vi || '';
    const en = item?.[field]?.en || '';
    return locale === 'en' && String(en).trim() ? en : vi || en || '';
  };
  return {
    _id: item._id,
    imageUrl: item.imageUrl || '',
    title: pick('title'),
    description: pick('description'),
    order: typeof item.order === 'number' ? item.order : 0,
  };
};

const localizeStrengths = (s, locale) => {
  if (!s) return null;
  const pick = (field) => {
    const vi = s?.[field]?.vi || '';
    const en = s?.[field]?.en || '';
    return locale === 'en' && String(en).trim() ? en : vi;
  };
  return {
    title: pick('title'),
    heading: pick('heading'),
    videoUrl: s.videoUrl || '',
    videoKind: s.videoKind === 'upload' ? 'upload' : 'youtube',
    items: (s.items || [])
      .filter((it) => it && it.active !== false)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((it) => ({
        _id: it._id,
        title: locale === 'en' && String(it?.title?.en || '').trim() ? it.title.en : it?.title?.vi || '',
        description:
          locale === 'en' && String(it?.description?.en || '').trim()
            ? it.description.en
            : it?.description?.vi || '',
        order: typeof it.order === 'number' ? it.order : 0,
      })),
  };
};

const localizeHomeSection = (s, locale) => {
  if (!s) return s;
  const pick = (field) => {
    const vi = s?.[field]?.vi || '';
    const en = s?.[field]?.en || '';
    return locale === 'en' && en.trim() ? en : vi;
  };
  return {
    _id: s._id,
    key: s.key,
    enabled: s.enabled !== false,
    order: typeof s.order === 'number' ? s.order : 0,
    title: pick('title'),
    subtitle: pick('subtitle'),
    limit: typeof s.limit === 'number' ? s.limit : 0,
  };
};

const localizeEcovadis = (e, locale) => {
  if (!e) return null;
  const pick = (field) => {
    const vi = e?.[field]?.vi || '';
    const en = e?.[field]?.en || '';
    return locale === 'en' && en.trim() ? en : vi;
  };
  return {
    eyebrow: pick('eyebrow'),
    title: pick('title'),
    subtitle: pick('subtitle'),
    imageUrl: e.imageUrl || '',
    badgeLabel: e.badgeLabel || '',
    link1Label: pick('link1Label'),
    link1Href: e.link1Href || '',
    link2Label: pick('link2Label'),
    link2Href: e.link2Href || '',
    active: e.active !== false,
  };
};

const localizeCareer = (c, locale) => {
  if (!c) return null;
  const pick = (field) => {
    const vi = c?.[field]?.vi || '';
    const en = c?.[field]?.en || '';
    return locale === 'en' && en.trim() ? en : vi || en || '';
  };
  return {
    imageUrl: c.imageUrl || '',
    heading: pick('heading'),
    subtitle: pick('subtitle'),
    ctaLabel: pick('ctaLabel'),
    ctaHref: c.ctaHref || '/career',
    active: c.active !== false,
  };
};

const normalizeId = (item) => {
  if (!item) return item;
  const raw = item._id;
  let idStr = null;
  if (raw == null) idStr = null;
  else if (typeof raw === 'string') idStr = raw;
  else if (typeof raw === 'object' && typeof raw.toHexString === 'function') idStr = raw.toHexString();
  else if (typeof raw === 'object' && raw._id) idStr = String(raw._id);
  else idStr = String(raw);
  return idStr ? { ...item, _id: idStr } : item;
};

const DEFAULT_APPEARANCE = {
  themes: [
    {
      id: 'tungviet-green',
      name: 'Xanh Tùng Việt',
      primary: '#145237',
      primaryLight: '#1F6B47',
      primaryDark: '#0C3523',
      accent: '#E07A1F',
      accentLight: '#F0A55A',
    },
  ],
  activeThemeId: 'tungviet-green',
  fontFamily: 'inter',
};

const normalizeAppearance = (appearance) => {
  const obj = appearance && typeof appearance.toObject === 'function'
    ? appearance.toObject()
    : appearance || {};
  const themes = Array.isArray(obj.themes) && obj.themes.length > 0
    ? obj.themes.map((t) => ({
        id: t.id || '',
        name: t.name || '',
        primary: t.primary || DEFAULT_APPEARANCE.themes[0].primary,
        primaryLight: t.primaryLight || DEFAULT_APPEARANCE.themes[0].primaryLight,
        primaryDark: t.primaryDark || DEFAULT_APPEARANCE.themes[0].primaryDark,
        accent: t.accent || DEFAULT_APPEARANCE.themes[0].accent,
        accentLight: t.accentLight || DEFAULT_APPEARANCE.themes[0].accentLight,
      }))
    : DEFAULT_APPEARANCE.themes;
  const activeThemeId = themes.some((t) => t.id === obj.activeThemeId)
    ? obj.activeThemeId
    : themes[0].id;
  return {
    themes,
    activeThemeId,
    fontFamily: obj.fontFamily || DEFAULT_APPEARANCE.fontFamily,
  };
};

const toClient = (doc, locale = 'vi') => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const heroSlides = (obj.heroSlides || [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((s) => localizeSlide(s, locale));
  const aboutSlides = (obj.aboutSlides || [])
    .filter((s) => s.active !== false)
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((s) => localizeAboutSlide(s, locale));
  return {
    logoUrl: obj.logoUrl || null,
    heroSlides,
    productsHeroImages: (obj.productsHeroImages || [])
      .filter((img) => img.active !== false && img.imageUrl)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((img) => ({
        _id: img._id,
        imageUrl: img.imageUrl || '',
        alt: img.alt || '',
      })),
    aboutSlides,
    about: obj.about ? localizeAbout(obj.about, locale) : null,
    fastFacts: (obj.fastFacts || []).map((f) => localizeFastFact(f, locale)),
    coreValues: (obj.coreValues || []).map((v) => localizeCoreValue(v, locale)),
    footer: obj.footer || null,
    seo: obj.seo || null,
    faviconUrl: obj.faviconUrl || null,
    floatingContacts: (obj.floatingContacts || [])
      .filter((c) => c.active !== false)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((c) => normalizeId({ _id: c._id, icon: c.icon || 'FiPhone', url: c.url || '', label: c.label || '' })),
    certificates: (obj.certificates || [])
      .filter((c) => c.active !== false)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((c) => localizeCertificate(c, locale)),
    testimonials: (obj.testimonials || [])
      .filter((t) => t.active !== false)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((t) => localizeTestimonial(t, locale)),
    widelyUsed: (obj.widelyUsed || [])
      .filter((w) => w.active !== false)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((w) => localizeWidelyUsed(w, locale)),
    whyChoose: (obj.whyChoose || [])
      .filter((w) => w.active !== false)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((w) => localizeWhyChoose(w, locale)),
    homeSections: (obj.homeSections || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((s) => localizeHomeSection(s, locale)),
    ecovadis: obj.ecovadis ? localizeEcovadis(obj.ecovadis, locale) : null,
    career: obj.career ? localizeCareer(obj.career, locale) : null,
    strengths: localizeStrengths(obj.strengths, locale),
    appearance: normalizeAppearance(obj.appearance),
    updatedAt: obj.updatedAt || null,
  };
};

const toAdmin = (doc) => {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    logoUrl: obj.logoUrl || null,
    logoFilename: obj.logoFilename || null,
    heroSlides: (obj.heroSlides || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeId),
    productsHeroImages: (obj.productsHeroImages || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeId),
    aboutSlides: (obj.aboutSlides || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeId),
    about: obj.about || null,
    fastFacts: (obj.fastFacts || []).map(normalizeId),
    coreValues: (obj.coreValues || []).map(normalizeId),
    floatingContacts: (obj.floatingContacts || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeId),
    certificates: (obj.certificates || []).map(normalizeId),
    testimonials: (obj.testimonials || []).map(normalizeId),
    widelyUsed: (obj.widelyUsed || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeId),
    whyChoose: (obj.whyChoose || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeId),
    homeSections: (obj.homeSections || []).map(normalizeId),
    ecovadis: obj.ecovadis || null,
    strengths: obj.strengths || null,
    career: obj.career || null,
    footer: obj.footer || null,
    seo: obj.seo || null,
    appearance: normalizeAppearance(obj.appearance),
    faviconUrl: obj.faviconUrl || null,
    faviconFilename: obj.faviconFilename || null,
    updatedAt: obj.updatedAt || null,
  };
};

export const siteConfigService = {
  async getConfig() {
    let config = await SiteConfig.findById(SITE_CONFIG_ID);
    if (!config) {
      config = await SiteConfig.create({ _id: SITE_CONFIG_ID });
    }
    await this.cleanLegacyPlaceholders(config);
    return config;
  },

  /**
   * Dọn các giá trị placeholder cũ đã được lưu trong DB (SĐT/email/địa chỉ/
   * copyright mặc định từ trước). Mục đích: không hiển thị dữ liệu giả.
   * Chỉ chạy khi phát hiện đúng giá trị placeholder cũ.
   */
  async cleanLegacyPlaceholders(config) {
    const footer = config.footer;
    if (!footer) return;
    const LEGACY = {
      about:
        'Chuyên cung cấp các loại cây cảnh chất lượng cao, từ cây trong nhà đến cây ngoài trời, mang thiên nhiên đến gần bạn hơn.',
      phone: '0123 456 789',
      email: 'contact@zuna.vn',
      address: '123 Đường Cây Xanh, TP.HCM',
      copyright: '© 2024 Zuna Tungviet. Tất cả quyền được bảo lưu.',
    };
    const patch = {};
    for (const [key, legacyValue] of Object.entries(LEGACY)) {
      if (footer[key] === legacyValue) patch[`footer.${key}`] = '';
    }
    if (Object.keys(patch).length === 0) return;
    await SiteConfig.updateOne({ _id: SITE_CONFIG_ID }, { $set: patch });
    Object.assign(footer, Object.fromEntries(Object.keys(patch).map((k) => [k.split('.')[1], ''])));
    invalidatePublicCache();
  },

  async getPublic(locale = 'vi') {
    const key = PUBLIC_KEY(locale);
    const cached = cacheStore.get(key);
    if (cached) return cached;
    const config = await this.getConfig();
    const payload = toClient(config, locale);
    cacheStore.set(key, payload, 300);
    return payload;
  },

  async getAdmin() {
    const config = await this.getConfig();
    return toAdmin(config);
  },

  async updateLogo({ logoUrl, logoFilename }) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { logoUrl, logoFilename },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async clearLogo() {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { logoUrl: null, logoFilename: null },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateFooter(payload) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { footer: payload } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async addHeroSlide(slide) {
    const config = await this.getConfig();
    const order = (config.heroSlides?.length || 0);
    const nextOrder = typeof slide.order === 'number' && slide.order >= 0 ? slide.order : order;
    config.heroSlides.push({ ...slide, order: nextOrder });
    await config.save();
    invalidatePublicCache();
    return config;
  },

  async updateHeroSlide(slideId, slide) {
    const current = await this.getConfig();
    const idx = (current.heroSlides || []).findIndex(
      (s) => String(s._id) === String(slideId)
    );
    if (idx === -1) {
      const { AppError } = await import('../utils/AppError.js');
      throw AppError.notFound('Không tìm thấy slide', 'SLIDE_NOT_FOUND');
    }
    current.heroSlides[idx] = { ...current.heroSlides[idx].toObject(), ...slide };
    await current.save();
    invalidatePublicCache();
    return current;
  },

  async deleteHeroSlide(slideId) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $pull: { heroSlides: { _id: slideId } } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async reorderHeroSlides(orderedIds) {
    const current = await this.getConfig();
    const map = new Map(
      (current.heroSlides || []).map((s) => [String(s._id), s])
    );
    const next = orderedIds
      .map((id) => map.get(String(id)))
      .filter(Boolean)
      .map((s, idx) => ({ ...s.toObject(), order: idx }));
    current.heroSlides = next;
    await current.save();
    invalidatePublicCache();
    return current;
  },

  /* ── Ảnh hero trang Sản phẩm ─────────────────────────────────────────── */

  async getProductsHeroImages() {
    const config = await this.getConfig();
    return (config.productsHeroImages || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((img) => ({
        _id: img._id,
        imageUrl: img.imageUrl || '',
        alt: img.alt || '',
        order: typeof img.order === 'number' ? img.order : 0,
        active: img.active !== false,
      }));
  },

  async addProductsHeroImage(payload) {
    const items = await this.getProductsHeroImages();
    items.push({ ...payload, order: items.length });
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { productsHeroImages: items } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    const list = config.productsHeroImages || [];
    return list[list.length - 1];
  },

  async updateProductsHeroImage(id, payload) {
    const config = await this.getConfig();
    const idx = (config.productsHeroImages || []).findIndex(
      (img) => String(img._id) === String(id)
    );
    if (idx === -1) return null;
    config.productsHeroImages[idx] = {
      ...config.productsHeroImages[idx].toObject(),
      ...payload,
    };
    await config.save();
    invalidatePublicCache();
    return config.productsHeroImages[idx];
  },

  async removeProductsHeroImage(id) {
    const config = await this.getConfig();
    const next = (config.productsHeroImages || [])
      .filter((img) => String(img._id) !== String(id))
      .map((img, idx) => ({ ...img.toObject(), order: idx }));
    await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { productsHeroImages: next } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return true;
  },

  async addAboutSlide(slide) {
    const config = await this.getConfig();
    const order = (config.aboutSlides?.length || 0);
    const nextOrder = typeof slide.order === 'number' && slide.order >= 0 ? slide.order : order;
    config.aboutSlides.push({ ...slide, order: nextOrder });
    await config.save();
    invalidatePublicCache();
    return config;
  },

  async updateAboutSlide(slideId, slide) {
    const current = await this.getConfig();
    const idx = (current.aboutSlides || []).findIndex(
      (s) => String(s._id) === String(slideId)
    );
    if (idx === -1) {
      const { AppError } = await import('../utils/AppError.js');
      throw AppError.notFound('Không tìm thấy slide', 'SLIDE_NOT_FOUND');
    }
    current.aboutSlides[idx] = { ...current.aboutSlides[idx].toObject(), ...slide };
    await current.save();
    invalidatePublicCache();
    return current;
  },

  async deleteAboutSlide(slideId) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $pull: { aboutSlides: { _id: slideId } } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async reorderAboutSlides(orderedIds) {
    const current = await this.getConfig();
    const map = new Map(
      (current.aboutSlides || []).map((s) => [String(s._id), s])
    );
    const next = orderedIds
      .map((id) => map.get(String(id)))
      .filter(Boolean)
      .map((s, idx) => ({ ...s.toObject(), order: idx }));
    current.aboutSlides = next;
    await current.save();
    invalidatePublicCache();
    return current;
  },

  async updateAbout(payload = {}) {
    const $set = {};
    if (payload.intro !== undefined) $set['about.intro'] = payload.intro || {};
    if (payload.history !== undefined) $set['about.history'] = payload.history || {};
    if (payload.foundedYear !== undefined) {
      $set['about.foundedYear'] = typeof payload.foundedYear === 'number' ? payload.foundedYear : null;
    }
    if (payload.company !== undefined) $set['about.company'] = payload.company || {};
    if (payload.fields !== undefined) $set['about.fields'] = payload.fields || {};
    if (Object.keys($set).length === 0) return this.getConfig();
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateFastFacts(facts) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { fastFacts: facts || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateCoreValues(values) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { coreValues: values || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateSeo(payload) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { seo: payload } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateAppearance(payload) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { appearance: payload } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateFavicon({ faviconUrl, faviconFilename }) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { faviconUrl, faviconFilename },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async clearFavicon() {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { faviconUrl: null, faviconFilename: null },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateFloatingContacts(contacts) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { floatingContacts: contacts || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    return config;
  },

  async updateCertificates(items) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { certificates: items || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  async updateEcovadis(payload) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { ecovadis: payload || {} } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  async updateCareer(payload) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { career: payload || {} } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  async updateStrengths(payload) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { strengths: payload || {} } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  async updateTestimonials(items) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { testimonials: items || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  /** Đọc mảng testimonial hiện tại (dạng plain object) để thao tác từng item. */
  async getTestimonials() {
    const config = await this.getConfig();
    return (config.testimonials || []).map((t) => ({
      _id: t._id,
      author: { vi: t.author?.vi || '', en: t.author?.en || '' },
      role: { vi: t.role?.vi || '', en: t.role?.en || '' },
      company: { vi: t.company?.vi || '', en: t.company?.en || '' },
      quote: { vi: t.quote?.vi || '', en: t.quote?.en || '' },
      country: { vi: t.country?.vi || '', en: t.country?.en || '' },
      avatarUrl: t.avatarUrl || '',
      order: typeof t.order === 'number' ? t.order : 0,
      active: t.active !== false,
    }));
  },

  /** Thêm một testimonial mới, tự gán order = cuối danh sách. */
  async addTestimonial(payload) {
    const items = await this.getTestimonials();
    items.push({ ...payload, order: items.length });
    const config = await this.updateTestimonials(items);
    const list = config.testimonials || [];
    return list[list.length - 1];
  },

  /** Cập nhật một testimonial theo id. Trả về null nếu không tìm thấy. */
  async updateTestimonial(id, payload) {
    const items = await this.getTestimonials();
    const idx = items.findIndex((t) => String(t._id) === String(id));
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...payload, _id: items[idx]._id };
    await this.updateTestimonials(items);
    return items[idx];
  },

  /** Xoá một testimonial theo id. */
  async removeTestimonial(id) {
    const items = await this.getTestimonials();
    const next = items.filter((t) => String(t._id) !== String(id));
    if (next.length === items.length) return null;
    await this.updateTestimonials(next.map((t, idx) => ({ ...t, order: idx })));
    return true;
  },

  /** Đặt lại thứ tự theo danh sách id đưa vào (body.order). */
  async reorderTestimonials(orderIds) {
    const items = await this.getTestimonials();
    const byId = new Map(items.map((t) => [String(t._id), t]));
    const next = [];
    (orderIds || []).forEach((id) => {
      const item = byId.get(String(id));
      if (item) {
        next.push(item);
        byId.delete(String(id));
      }
    });
    // Giữ lại các item không có trong danh sách id (an toàn dữ liệu).
    byId.forEach((item) => next.push(item));
    await this.updateTestimonials(next.map((t, idx) => ({ ...t, order: idx })));
    return next;
  },

  /**
   * Nạp dữ liệu mẫu cho section "Đối tác toàn cầu".
   *
   * @param {Array}  samples danh sách mẫu (đã sanitize)
   * @param {'append'|'replace'} mode
   *   - 'append'  : bổ sung các mục chưa có, giữ nguyên mục cũ
   *   - 'replace' : ghi đè toàn bộ danh sách bằng dữ liệu mẫu
   */
  async seedTestimonials(samples, mode = 'append') {
    // Khoá nhận diện: cùng tác giả + công ty => cùng một đối tác.
    const keyOf = (t) =>
      [t.author?.vi || t.author?.en, t.company?.vi || t.company?.en]
        .join('|')
        .trim()
        .toLowerCase();

    const existing = mode === 'replace' ? [] : await this.getTestimonials();
    const seen = new Set(existing.map(keyOf));
    const next = [...existing];
    let added = 0;

    samples.forEach((s) => {
      const key = keyOf(s);
      if (seen.has(key)) return;
      seen.add(key);
      next.push({ ...s, order: next.length });
      added += 1;
    });

    const config = await this.updateTestimonials(next);
    const items = config.testimonials || [];
    return {
      added,
      skipped: samples.length - added,
      total: items.length,
      items,
    };
  },

  /** Ghi đè toàn bộ mảng "Widely used in" (dùng nội bộ cho các thao tác từng item). */
  async updateWidelyUsedList(items) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { widelyUsed: items || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  /** Đọc mảng "Widely used in" dạng plain object (song ngữ) cho Admin. */
  async getWidelyUsed() {
    const config = await this.getConfig();
    return (config.widelyUsed || []).map((w) => ({
      _id: w._id,
      imageUrl: w.imageUrl || '',
      linkUrl: w.linkUrl || '',
      title: { vi: w.title?.vi || '', en: w.title?.en || '' },
      description: { vi: w.description?.vi || '', en: w.description?.en || '' },
      order: typeof w.order === 'number' ? w.order : 0,
      active: w.active !== false,
    }));
  },

  /** Thêm một mục mới, order = cuối danh sách. */
  async addWidelyUsed(payload) {
    const items = await this.getWidelyUsed();
    items.push({ ...payload, order: items.length });
    const config = await this.updateWidelyUsedList(items);
    const list = config.widelyUsed || [];
    return list[list.length - 1];
  },

  /** Cập nhật một mục theo id. Trả về null nếu không tìm thấy. */
  async updateWidelyUsed(id, payload) {
    const items = await this.getWidelyUsed();
    const idx = items.findIndex((w) => String(w._id) === String(id));
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...payload, _id: items[idx]._id };
    await this.updateWidelyUsedList(items);
    return items[idx];
  },

  /** Xoá một mục theo id. */
  async removeWidelyUsed(id) {
    const items = await this.getWidelyUsed();
    const next = items.filter((w) => String(w._id) !== String(id));
    if (next.length === items.length) return null;
    await this.updateWidelyUsedList(next.map((w, idx) => ({ ...w, order: idx })));
    return true;
  },

  /** Xoá nhiều mục theo danh sách id, sau đó đánh lại order liên tục. */
  async removeManyWidelyUsed(ids = []) {
    const idSet = new Set((ids || []).map(String));
    const items = await this.getWidelyUsed();
    const next = items.filter((w) => !idSet.has(String(w._id)));
    const removed = items.length - next.length;
    if (removed > 0) {
      await this.updateWidelyUsedList(next.map((w, idx) => ({ ...w, order: idx })));
    }
    return { removed, remaining: next.length };
  },

  /** Bật/tắt hiển thị cho nhiều mục cùng lúc. */
  async setActiveWidelyUsed(ids = [], isActive = true) {
    const idSet = new Set((ids || []).map(String));
    const items = await this.getWidelyUsed();
    let modified = 0;
    const next = items.map((w) => {
      if (!idSet.has(String(w._id))) return w;
      modified += 1;
      return { ...w, active: isActive === true };
    });
    if (modified > 0) await this.updateWidelyUsedList(next);
    return { modified, remaining: next.length };
  },

  /** Đặt lại thứ tự theo danh sách id (giữ các mục không có trong danh sách ở cuối). */
  async reorderWidelyUsed(orderIds) {
    const items = await this.getWidelyUsed();
    const byId = new Map(items.map((w) => [String(w._id), w]));
    const next = [];
    (orderIds || []).forEach((id) => {
      const item = byId.get(String(id));
      if (item) {
        next.push(item);
        byId.delete(String(id));
      }
    });
    byId.forEach((item) => next.push(item));
    await this.updateWidelyUsedList(next.map((w, idx) => ({ ...w, order: idx })));
    return next;
  },

  async updateHomeSections(items) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { homeSections: items || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  /* ── Why choose Tung Viet ─────────────────────────────────────────────── */

  /** Ghi đè toàn bộ mảng "Why choose" (dùng nội bộ cho các thao tác từng item). */
  async updateWhyChooseList(items) {
    const config = await SiteConfig.findByIdAndUpdate(
      SITE_CONFIG_ID,
      { $set: { whyChoose: items || [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    invalidatePublicCache();
    invalidateHomeCache();
    return config;
  },

  /** Đọc mảng "Why choose" dạng plain object (song ngữ) cho Admin. */
  async getWhyChoose() {
    const config = await this.getConfig();
    return (config.whyChoose || []).map((w) => ({
      _id: w._id,
      imageUrl: w.imageUrl || '',
      title: { vi: w.title?.vi || '', en: w.title?.en || '' },
      description: { vi: w.description?.vi || '', en: w.description?.en || '' },
      order: typeof w.order === 'number' ? w.order : 0,
      active: w.active !== false,
    }));
  },

  /** Thêm một mục mới, order = cuối danh sách. */
  async addWhyChoose(payload) {
    const items = await this.getWhyChoose();
    items.push({ ...payload, order: items.length });
    const config = await this.updateWhyChooseList(items);
    const list = config.whyChoose || [];
    return list[list.length - 1];
  },

  /** Cập nhật một mục theo id. Trả về null nếu không tìm thấy. */
  async updateWhyChoose(id, payload) {
    const items = await this.getWhyChoose();
    const idx = items.findIndex((w) => String(w._id) === String(id));
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...payload, _id: items[idx]._id };
    await this.updateWhyChooseList(items);
    return items[idx];
  },

  /** Xoá một mục theo id. */
  async removeWhyChoose(id) {
    const items = await this.getWhyChoose();
    const next = items.filter((w) => String(w._id) !== String(id));
    if (next.length === items.length) return null;
    await this.updateWhyChooseList(next.map((w, idx) => ({ ...w, order: idx })));
    return true;
  },

  /** Xoá nhiều mục theo danh sách id, sau đó đánh lại order liên tục. */
  async removeManyWhyChoose(ids = []) {
    const idSet = new Set((ids || []).map(String));
    const items = await this.getWhyChoose();
    const next = items.filter((w) => !idSet.has(String(w._id)));
    const removed = items.length - next.length;
    if (removed > 0) {
      await this.updateWhyChooseList(next.map((w, idx) => ({ ...w, order: idx })));
    }
    return { removed, remaining: next.length };
  },

  /** Bật/tắt hiển thị cho nhiều mục cùng lúc. */
  async setActiveWhyChoose(ids = [], isActive = true) {
    const idSet = new Set((ids || []).map(String));
    const items = await this.getWhyChoose();
    let modified = 0;
    const next = items.map((w) => {
      if (!idSet.has(String(w._id))) return w;
      modified += 1;
      return { ...w, active: isActive === true };
    });
    if (modified > 0) await this.updateWhyChooseList(next);
    return { modified, remaining: next.length };
  },

  /** Đặt lại thứ tự theo danh sách id (giữ các mục không có trong danh sách ở cuối). */
  async reorderWhyChoose(orderIds) {
    const items = await this.getWhyChoose();
    const byId = new Map(items.map((w) => [String(w._id), w]));
    const next = [];
    (orderIds || []).forEach((id) => {
      const item = byId.get(String(id));
      if (item) {
        next.push(item);
        byId.delete(String(id));
      }
    });
    byId.forEach((item) => next.push(item));
    await this.updateWhyChooseList(next.map((w, idx) => ({ ...w, order: idx })));
    return next;
  },
};