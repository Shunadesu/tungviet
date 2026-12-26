import express from 'express';
import {
  getSiteConfig,
  updateLogoByUrl,
  uploadLogo,
  clearLogo,
  updateFooter,
  addHeroSlide,
  updateHeroSlide,
  deleteHeroSlide,
  reorderHeroSlides,
  getProductsHeroImages,
  addProductsHeroImage,
  updateProductsHeroImage,
  deleteProductsHeroImage,
  addAboutSlide,
  updateAboutSlide,
  deleteAboutSlide,
  reorderAboutSlides,
  updateAbout,
  updateFastFacts,
  updateCoreValues,
  updateSeo,
  updateAppearance,
  uploadFavicon,
  clearFavicon,
  updateFloatingContacts,
  updateCertificates,
  updateEcovadis,
  updateTestimonials,
  getTestimonials,
  addTestimonial,
  updateTestimonialById,
  deleteTestimonial,
  reorderTestimonials,
  seedTestimonials,
  updateHomeSections,
  updateStrengths,
  getWidelyUsed,
  addWidelyUsed,
  updateWidelyUsedById,
  deleteWidelyUsed,
  bulkWidelyUsed,
  reorderWidelyUsed,
  getWhyChoose,
  addWhyChoose,
  updateWhyChooseById,
  deleteWhyChoose,
  bulkWhyChoose,
  reorderWhyChoose,
  updateCareer,
} from '../../controllers/siteConfig.controller.js';
import { adminAuth } from '../../middlewares/auth.js';
import { uploadSingle } from '../../middlewares/upload.js';

const router = express.Router();

/**
 * @openapi
 * /api/admin/site-config:
 *   get:
 *     tags: [Admin - Site Config]
 *     summary: Lấy toàn bộ cấu hình site (logo, banner, heroSlides, footer)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/', adminAuth, getSiteConfig);

/**
 * @openapi
 * /api/admin/site-config/logo:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật logo bằng URL
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá logo
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/logo', adminAuth, updateLogoByUrl);
router.delete('/logo', adminAuth, clearLogo);

/**
 * @openapi
 * /api/admin/site-config/logo/upload:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Upload file logo trực tiếp
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/logo/upload', adminAuth, uploadSingle('file'), uploadLogo);

/**
 * @openapi
 * /api/admin/site-config/footer:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật cấu hình footer (liên hệ + mô tả + copyright)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/footer', adminAuth, updateFooter);

/**
 * @openapi
 * /api/admin/site-config/hero-slides:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thêm một hero slide
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Created }
 */
router.post('/hero-slides', adminAuth, addHeroSlide);

/**
 * @openapi
 * /api/admin/site-config/hero-slides/reorder:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Sắp xếp lại thứ tự hero slides (body là mảng slideId)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/hero-slides/reorder', adminAuth, reorderHeroSlides);

/**
 * @openapi
 * /api/admin/site-config/hero-slides/{slideId}:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật một hero slide
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: slideId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá một hero slide
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: slideId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.put('/hero-slides/:slideId', adminAuth, updateHeroSlide);
router.delete('/hero-slides/:slideId', adminAuth, deleteHeroSlide);

/**
 * @openapi
 * /api/admin/site-config/about-slides:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thêm một about slide
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Created }
 */
router.post('/about-slides', adminAuth, addAboutSlide);

/**
 * @openapi
 * /api/admin/site-config/about-slides/reorder:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Sắp xếp lại thứ tự about slides
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/about-slides/reorder', adminAuth, reorderAboutSlides);

/**
 * @openapi
 * /api/admin/site-config/about-slides/{slideId}:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật một about slide
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: slideId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá một about slide
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: slideId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.put('/about-slides/:slideId', adminAuth, updateAboutSlide);
router.delete('/about-slides/:slideId', adminAuth, deleteAboutSlide);

/**
 * @openapi
 * /api/admin/site-config/about:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật mô tả & lịch sử About
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/about', adminAuth, updateAbout);

/**
 * @openapi
 * /api/admin/site-config/fast-facts:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật Fast Facts
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/fast-facts', adminAuth, updateFastFacts);

/**
 * @openapi
 * /api/admin/site-config/core-values:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật Core Values
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/core-values', adminAuth, updateCoreValues);

/**
 * @openapi
 * /api/admin/site-config/seo:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cap nhat SEO global
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/seo', adminAuth, updateSeo);

/**
 * @openapi
 * /api/admin/site-config/appearance:
 *   put:
 *     tags: [Admin]
 *     summary: Cập nhật theme màu và font chữ cho client
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               themes:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id: { type: string }
 *                     name: { type: string }
 *                     primary: { type: string, example: '#145237' }
 *                     primaryLight: { type: string }
 *                     primaryDark: { type: string }
 *                     accent: { type: string }
 *                     accentLight: { type: string }
 *               activeThemeId: { type: string }
 *               fontFamily:
 *                 type: string
 *                 enum: [inter, beVietnamPro, manrope, plusJakartaSans, poppins]
 *     responses:
 *       200: { description: OK }
 */
router.put('/appearance', adminAuth, updateAppearance);

/**
 * @openapi
 * /api/admin/site-config/favicon/upload:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Upload favicon
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá favicon
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/favicon/upload', adminAuth, uploadSingle('file'), uploadFavicon);
router.delete('/favicon', adminAuth, clearFavicon);

/**
 * @openapi
 * /api/admin/site-config/floating-contacts:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật danh sách liên hệ nổi (phone, messenger, zalo...)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/floating-contacts', adminAuth, updateFloatingContacts);

/**
 * @openapi
 * /api/admin/site-config/certificates:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật danh sách chứng nhận hiển thị trên trang chủ
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/certificates', adminAuth, updateCertificates);

/**
 * @openapi
 * /api/admin/site-config/ecovadis:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật nội dung band EcoVadis hiển thị trên trang chủ
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/ecovadis', adminAuth, updateEcovadis);

/**
 * @openapi
 * /api/admin/site-config/testimonials:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật danh sách đánh giá khách hàng
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/testimonials', adminAuth, updateTestimonials);

/**
 * @openapi
 * /api/admin/site-config/testimonials:
 *   get:
 *     tags: [Admin - Site Config]
 *     summary: Lấy danh sách đánh giá (dạng song ngữ) để quản trị
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/testimonials', adminAuth, getTestimonials);

/**
 * @openapi
 * /api/admin/site-config/testimonials:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thêm một đánh giá mới
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/testimonials', adminAuth, addTestimonial);

/**
 * @openapi
 * /api/admin/site-config/testimonials/reorder:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Đặt lại thứ tự hiển thị các đánh giá
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/testimonials/reorder', adminAuth, reorderTestimonials);

/**
 * @openapi
 * /api/admin/site-config/testimonials/seed:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Nạp dữ liệu mẫu cho section Đối tác toàn cầu
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/testimonials/seed', adminAuth, seedTestimonials);

/**
 * @openapi
 * /api/admin/site-config/testimonials/{id}:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật một đánh giá
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá một đánh giá
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/testimonials/:id', adminAuth, updateTestimonialById);
router.delete('/testimonials/:id', adminAuth, deleteTestimonial);

/**
 * @openapi
 * /api/admin/site-config/home-sections:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật cấu hình bật/tắt + tiêu đề từng section trên trang chủ
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/home-sections', adminAuth, updateHomeSections);

/**
 * @openapi
 * /api/admin/site-config/strengths:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật section Our Strengths (video + danh sách điểm mạnh)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/strengths', adminAuth, updateStrengths);

/**
 * @openapi
 * /api/admin/site-config/widely-used:
 *   get:
 *     tags: [Admin - Site Config]
 *     summary: Lấy danh sách mục "Widely used in" (song ngữ)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thêm một mục "Widely used in"
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/widely-used', adminAuth, getWidelyUsed);
router.post('/widely-used', adminAuth, addWidelyUsed);

/**
 * @openapi
 * /api/admin/site-config/widely-used/bulk:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thao tác hàng loạt (xoá / bật-tắt hiển thị)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/widely-used/bulk', adminAuth, bulkWidelyUsed);

/**
 * @openapi
 * /api/admin/site-config/widely-used/reorder:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Sắp xếp lại thứ tự "Widely used in" (body { order })
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/widely-used/reorder', adminAuth, reorderWidelyUsed);

/**
 * @openapi
 * /api/admin/site-config/widely-used/{id}:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật một mục "Widely used in"
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá một mục "Widely used in"
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.put('/widely-used/:id', adminAuth, updateWidelyUsedById);
router.delete('/widely-used/:id', adminAuth, deleteWidelyUsed);

/**
 * @openapi
 * /api/admin/site-config/why-choose:
 *   get:
 *     tags: [Admin - Site Config]
 *     summary: Lấy danh sách mục "Why choose Tung Viet" (song ngữ)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thêm một mục "Why choose Tung Viet"
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/why-choose', adminAuth, getWhyChoose);
router.post('/why-choose', adminAuth, addWhyChoose);

/**
 * @openapi
 * /api/admin/site-config/why-choose/bulk:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thao tác hàng loạt (xoá / bật-tắt hiển thị)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/why-choose/bulk', adminAuth, bulkWhyChoose);

/**
 * @openapi
 * /api/admin/site-config/why-choose/reorder:
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Sắp xếp lại thứ tự "Why choose Tung Viet" (body { order })
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.post('/why-choose/reorder', adminAuth, reorderWhyChoose);

/**
 * @openapi
 * /api/admin/site-config/why-choose/{id}:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật một mục "Why choose Tung Viet"
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Admin - Site Config]
 *     summary: Xoá một mục "Why choose Tung Viet"
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.put('/why-choose/:id', adminAuth, updateWhyChooseById);
router.delete('/why-choose/:id', adminAuth, deleteWhyChoose);

/**
 * @openapi
 * /api/admin/site-config/career:
 *   put:
 *     tags: [Admin - Site Config]
 *     summary: Cập nhật section "Career at Tung Viet" trên trang chủ
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.put('/career', adminAuth, updateCareer);

/**
 * @openapi
 * /api/admin/site-config/products-hero-images:
 *   get:
 *     tags: [Admin - Site Config]
 *     summary: Danh sách ảnh hero trang Sản phẩm
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 *   post:
 *     tags: [Admin - Site Config]
 *     summary: Thêm ảnh hero trang Sản phẩm
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Created }
 */
router.get('/products-hero-images', adminAuth, getProductsHeroImages);
router.post('/products-hero-images', adminAuth, addProductsHeroImage);
router.put('/products-hero-images/:id', adminAuth, updateProductsHeroImage);
router.delete('/products-hero-images/:id', adminAuth, deleteProductsHeroImage);

export default router;