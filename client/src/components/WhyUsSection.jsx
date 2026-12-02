import { useTranslation } from 'react-i18next';
import useHomeSection from '../hooks/useHomeSection';

/**
 * WhyUsSection - khối "Tùng Việt trong số liệu" của trang chủ.
 *
 * Hiện tại section hiển thị bằng ảnh thiết kế (full width, full height):
 *  - Desktop: /solieusections.png      (1774x887  — tỉ lệ 2:1)
 *  - Mobile : /solieusections-mobile.png (1086x1448 — tỉ lệ 3:4)
 *
 * Admin vẫn có thể bật/tắt section này qua home section key = "whyUs".
 */
const WhyUsSection = () => {
  const { t } = useTranslation();
  const section = useHomeSection('whyUs');

  if (!section.enabled) return null;

  return (
    <section className="relative w-full bg-white" aria-label={t('highlights.title')}>
      <picture>
        <source media="(max-width: 767px)" srcSet="/solieusections-mobile.png" />
        <img
          src="/solieusections.png"
          alt={section.title || t('highlights.title')}
          width={1774}
          height={887}
          className="block w-full h-auto"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </section>
  );
};

export default WhyUsSection;
