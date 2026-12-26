import { useTranslation } from 'react-i18next';
import HeroSlider from './HeroSlider';
import CapabilitiesImageSection from './CapabilitiesImageSection';
import WhyUsSection from './WhyUsSection';
import MarketShowcaseSection from './MarketShowcaseSection';
import WidelyUsedSection from './WidelyUsedSection';
import WhyChooseSection from './WhyChooseSection';
import CareerSection from './CareerSection';
import FeaturedProductsCarousel from './FeaturedProductsCarousel';
import TestimonialsSection from './TestimonialsSection';
import PartnersSection from './PartnersSection';
import EcovadisAwardSection from './EcovadisAwardSection';
import CertificatesSection from './CertificatesSection';
import BlogTeaserSection from './BlogTeaserSection';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SUPPORTED_LOCALES } from '../i18n';

/**
 * HomeAggregator - dựng trang chủ theo thứ tự khối của wireframe:
 *
 *   MKT (hero) → Thị trường → Highlights (số liệu) → Slide (sản phẩm)
 *   → Feedback (cảm nhận) → Doanh nghiệp (đối tác) → Chứng nhận/EcoVadis
 *   → Bài viết
 *
 * Khối Form (QuoteSection) do Layout.jsx mount nên nằm sau cùng, trước Footer.
 * Mỗi section tự tôn trọng cờ bật/tắt từ Admin qua hook `useHomeSection`.
 */
const HomeAggregator = () => {
  const { i18n } = useTranslation();
  const { ecovadis } = useSiteConfig();
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';

  return (
    <div className="bg-white">
      {/* MKT — hero slider */}
      <HeroSlider />

      {/* Thị trường */}
      <MarketShowcaseSection />

      {/* Widely used in — lưới ứng dụng */}
      <WidelyUsedSection />

      {/* Career at Tung Viet — section 06 */}
      <CareerSection />

      {/* Highlights — 5 ô số liệu */}
      <WhyUsSection />

      {/* Why choose Tung Viet — vòng tròn ảnh so le (đặt sau khối số liệu) */}
      <WhyChooseSection />

      {/* Slide — carousel sản phẩm nổi bật */}
      <FeaturedProductsCarousel />

      {/* Năng lực và thế mạnh — ảnh thiết kế full-bleed */}
      <CapabilitiesImageSection />

      {/* Feedback — cảm nhận khách hàng */}
      <TestimonialsSection />

      {/* Doanh nghiệp — đối tác & khách hàng */}
      <PartnersSection />

      {/* Sustainability — chứng nhận & EcoVadis */}
      <CertificatesSection />
      <EcovadisAwardSection content={ecovadis} lang={lang} />

      {/* Bài viết */}
      <BlogTeaserSection />
    </div>
  );
};

export default HomeAggregator;
