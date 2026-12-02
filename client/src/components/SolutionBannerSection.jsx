import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES } from '../i18n';

/**
 * SolutionBannerSection — khối banner **chỉ dùng ảnh**, hiển thị tràn viền
 * (full-bleed) trên toàn bộ chiều rộng trang, đặt ngay phía trên section
 * "Nhận báo giá" (QuoteSection).
 *
 * Vì ảnh đã chứa sẵn nội dung chữ (tiêu đề, mô tả, CTA) được dựng sẵn theo
 * từng ngôn ngữ, component KHÔNG chồng thêm text hay nút bấm lên trên ảnh.
 * Chỉ có một <picture> để trình duyệt chọn đúng biến thể:
 *
 *   - Desktop (≥768px): section1_desktop_{vn|en}  (1920x819)
 *   - Mobile  (<768px): section1_mobile_{vn|en}   (1086x1448)
 *
 * Mỗi biến thể có bản .webp (ưu tiên, ~150KB) và .png (fallback cho trình
 * duyệt cũ). Ảnh nằm trong `public/page/home/` nên được tham chiếu bằng
 * đường dẫn tuyệt đối `/page/home/...` (không qua import để Vite không xử
 * lý lại).
 */
const ASSETS = {
  vi: {
    desktopWebp: '/page/home/section1_desktop_vn.webp',
    desktopPng: '/page/home/section1_desktop_vn.png',
    mobileWebp: '/page/home/section1_mobile_vn.webp',
    mobilePng: '/page/home/section1_mobile_vn.png',
  },
  en: {
    desktopWebp: '/page/home/section1_desktop_en.webp',
    desktopPng: '/page/home/section1_desktop_en.png',
    mobileWebp: '/page/home/section1_mobile_en.webp',
    mobilePng: '/page/home/section1_mobile_en.png',
  },
};

const SolutionBannerSection = () => {
  const { t, i18n } = useTranslation();

  // Ngôn ngữ hiện tại: ưu tiên ngôn ngữ trên URL (đã được LocaleGuard chuẩn
  // hoá), fallback về i18n.language rồi tới 'vi'.
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const assets = ASSETS[lang] || ASSETS.vi;

  const alt = t('solutionBanner.alt');

  return (
    <section
      className="relative w-full bg-white overflow-hidden"
      aria-label={alt}
    >
      <picture>
        {/* Mobile: ảnh dọc 3:4, khớp với aspect-ratio bên dưới nên không bị crop */}
        <source media="(max-width: 767px)" type="image/webp" srcSet={assets.mobileWebp} />
        <source media="(max-width: 767px)" type="image/png" srcSet={assets.mobilePng} />
        {/* Desktop: ảnh ngang 1920x819 */}
        <source media="(min-width: 768px)" type="image/webp" srcSet={assets.desktopWebp} />
        <img
          src={assets.desktopPng}
          alt={alt}
          // Không set width/height để tránh ép tỉ lệ ảnh sai ở mobile;
          // dùng aspect-ratio theo breakpoint để giữ chỗ (chống CLS).
          className="block w-full aspect-[1086/1448] md:aspect-[1920/819] object-cover"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </section>
  );
};

export default SolutionBannerSection;
