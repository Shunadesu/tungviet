import mongoose from 'mongoose';

const SITE_ID = 'site';

const heroCtaSchema = new mongoose.Schema(
  {
    label: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    href: { type: String, trim: true, default: '' },
    style: {
      type: String,
      enum: ['solid', 'outline', 'ghost'],
      default: 'solid',
    },
  },
  { _id: false }
);

const heroSlideSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    // NEW: skeleton rebuild (Phase 1)
    variant: {
      type: String,
      enum: ['fullscreen', 'split', 'compact'],
      default: 'fullscreen',
    },
    eyebrow: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    ctaPrimary: { type: heroCtaSchema, default: null },
    ctaSecondary: { type: heroCtaSchema, default: null },
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'auto',
    },
    scrollHint: { type: Boolean, default: true },
    height: {
      type: String,
      enum: ['fullscreen', 'large', 'medium'],
      default: 'fullscreen',
    },
    animationPreset: {
      type: String,
      enum: ['fade-up', 'fade', 'slide'],
      default: 'fade-up',
    },
    backgroundOverlay: { type: Number, default: 50, min: 0, max: 100 },
  },
  { _id: true, timestamps: true }
);

const aboutSlideSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    subtitle: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true, timestamps: true }
);

// Section "Giới thiệu công ty" trên trang About: 2 ảnh + eyebrow/title/đoạn văn song ngữ.
const aboutCompanyParagraphSchema = new mongoose.Schema(
  {
    vi: { type: String, trim: true, default: '' },
    en: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const aboutCompanyContentSchema = new mongoose.Schema(
  {
    eyebrow: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    paragraphs: { type: [aboutCompanyParagraphSchema], default: [] },
    // Ảnh doanh nghiệp (cột trái, tỉ lệ 4:3)
    imageUrl: { type: String, default: '' },
    // Ảnh nhà máy (dải rộng, tỉ lệ 21:9)
    image2Url: { type: String, default: '' },
  },
  { _id: false }
);

// Section "Lĩnh vực hoạt động" trên trang About: tối đa 3 mục cố định
// (Nghiên cứu & Phát triển, Sản xuất, Xuất khẩu), mỗi mục có ảnh tròn + mô tả.
const aboutFieldItemSchema = new mongoose.Schema(
  {
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    subtitle: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const aboutFieldsSchema = new mongoose.Schema(
  {
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    items: { type: [aboutFieldItemSchema], default: [] },
  },
  { _id: false }
);

const fastFactSchema = new mongoose.Schema(
  {
    label: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    value: { type: Number, default: 0 },
    suffix: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
  },
  { _id: true }
);

const coreValueSchema = new mongoose.Schema(
  {
    icon: { type: String, trim: true, default: 'FiAward' },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
  },
  { _id: true }
);

const floatingContactSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'FiPhone' },
    url: { type: String, required: true },
    label: { type: String, default: '' },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: true, timestamps: true }
);

const certificateSchema = new mongoose.Schema(
  {
    name: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    imageUrl: { type: String, default: '' },
    externalUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

const testimonialSchema = new mongoose.Schema(
  {
    author: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    role: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    company: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    quote: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    country: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    avatarUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

// Section "Widely used in": ảnh tròn + tên ứng dụng + mô tả ngắn (song ngữ).
const widelyUsedItemSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, default: '' },
    linkUrl: { type: String, default: '' },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

// Section "Why choose Tung Viet": ảnh tròn + tiêu đề + mô tả ngắn (song ngữ).
const whyChooseItemSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, default: '' },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

const ecovadisSchema = new mongoose.Schema(
  {
    eyebrow: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    subtitle: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    imageUrl: { type: String, default: '' },
    badgeLabel: { type: String, default: '' },
    link1Label: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    link1Href: { type: String, default: '' },
    link2Label: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    link2Href: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { _id: false }
);

const strengthsItemSchema = new mongoose.Schema(
  {
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    description: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

const strengthsSchema = new mongoose.Schema(
  {
    title: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    heading: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    videoUrl: { type: String, default: '' },
    videoKind: {
      type: String,
      enum: ['youtube', 'upload'],
      default: 'youtube',
    },
    items: { type: [strengthsItemSchema], default: [] },
  },
  { _id: false }
);

// Section "Career at Tung Viet" trên trang chủ: ảnh đội ngũ + tiêu đề + CTA.
// Danh sách vị trí tuyển dụng lấy từ model CareerJob (không lưu trong config).
const careerSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, default: '' },
    heading: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    subtitle: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    ctaLabel: {
      vi: { type: String, trim: true, default: '' },
      en: { type: String, trim: true, default: '' },
    },
    ctaHref: { type: String, default: '/career' },
    active: { type: Boolean, default: true },
  },
  { _id: false }
);

const homeSectionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      enum: [
        'hero',
        'strengths',
        'whyUs',
        'process',
        'featuredProducts',
        'newProducts',
        'popularProducts',
        'markets',
        'industries',
        'fastFacts',
        'coreValues',
        'certificates',
        'testimonials',
        'blog',
        'partners',
        'members',
        'quoteSection',
        'locations',
        'ecovadis',
        'widelyUsed',
        'whyChoose',
        'career',
      ],
      required: true,
    },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    title: {
      vi: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    subtitle: {
      vi: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    limit: { type: Number, default: 0 },
  },
  { _id: true }
);

const footerSchema = new mongoose.Schema(
  {
    // Không đặt giá trị mặc định giả (SĐT/email/địa chỉ/copyright).
    // Nếu Admin chưa cấu hình thì để trống — client sẽ ẩn phần tương ứng.
    about: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    copyright: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    mapEmbed: { type: String, default: '' },
  },
  { _id: false }
);

const seoSchema = new mongoose.Schema(
  {
    defaultTitle: { type: String, default: 'Zuna Tungviet' },
    defaultDescription: { type: String, default: '' },
    defaultKeywords: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    siteUrl: { type: String, default: 'https://tungviet.fun' },
  },
  { _id: false }
);

// Theme màu + font cho toàn bộ trang khách hàng (client).
// Mỗi theme là một bộ màu hex; client tự sinh thang 50-950 từ primary.
export const THEME_FONT_KEYS = [
  'inter',
  'beVietnamPro',
  'manrope',
  'plusJakartaSans',
  'poppins',
];

const appearanceThemeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    primary: { type: String, default: '#145237' },
    primaryLight: { type: String, default: '#1F6B47' },
    primaryDark: { type: String, default: '#0C3523' },
    accent: { type: String, default: '#E07A1F' },
    accentLight: { type: String, default: '#F0A55A' },
  },
  { _id: false }
);

const appearanceSchema = new mongoose.Schema(
  {
    themes: { type: [appearanceThemeSchema], default: [] },
    activeThemeId: { type: String, default: '' },
    fontFamily: {
      type: String,
      enum: THEME_FONT_KEYS,
      default: 'inter',
    },
  },
  { _id: false }
);

// Ảnh cho khung "HERO PRODUCT IMAGE" trên trang /products.
// Admin có thể thêm / sửa / xoá nhiều ảnh; ảnh active đầu tiên hiển thị trên client.
const productsHeroImageSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true, timestamps: true }
);

const siteConfigSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: SITE_ID,
      immutable: true,
    },
    logoUrl: { type: String, default: null },
    logoFilename: { type: String, default: null },
    heroSlides: { type: [heroSlideSchema], default: [] },
    productsHeroImages: { type: [productsHeroImageSchema], default: [] },
    aboutSlides: { type: [aboutSlideSchema], default: [] },
    about: {
      intro: {
        vi: { type: String, default: '' },
        en: { type: String, default: '' },
      },
      history: {
        vi: { type: String, default: '' },
        en: { type: String, default: '' },
      },
      foundedYear: { type: Number, default: null },
      company: { type: aboutCompanyContentSchema, default: () => ({}) },
      fields: { type: aboutFieldsSchema, default: () => ({}) },
    },
    fastFacts: { type: [fastFactSchema], default: [] },
    coreValues: { type: [coreValueSchema], default: [] },
    footer: { type: footerSchema, default: () => ({}) },
    floatingContacts: { type: [floatingContactSchema], default: [] },
    certificates: { type: [certificateSchema], default: [] },
    testimonials: { type: [testimonialSchema], default: [] },
    widelyUsed: { type: [widelyUsedItemSchema], default: [] },
    whyChoose: { type: [whyChooseItemSchema], default: [] },
    homeSections: { type: [homeSectionSchema], default: [] },
    strengths: { type: strengthsSchema, default: () => ({}) },
    ecovadis: { type: ecovadisSchema, default: () => ({}) },
    career: { type: careerSchema, default: () => ({}) },
    seo: { type: seoSchema, default: () => ({}) },
    appearance: { type: appearanceSchema, default: () => ({}) },
    faviconUrl: { type: String, default: null },
    faviconFilename: { type: String, default: null },
  },
  { timestamps: true }
);

const SiteConfig = mongoose.model('SiteConfig', siteConfigSchema);

export const SITE_CONFIG_ID = SITE_ID;
export default SiteConfig;