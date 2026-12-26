import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES } from '../i18n';

/**
 * CapabilitiesImageSection — thay cho section "Our Strengths" (video + danh
 * sách số liệu) bằng một ảnh thiết kế full-bleed đã có sẵn nội dung.
 * Ảnh nằm trong `public/page/home/` nên dùng đường dẫn tuyệt đối.
 */
const CapabilitiesImageSection = () => {
  const { i18n } = useTranslation();
  const isEN = SUPPORTED_LOCALES.includes(i18n.language) && i18n.language === 'en';

  return (
    <section
      className="relative w-full overflow-hidden bg-white"
      aria-label={isEN ? 'Our Capabilities & Strengths' : 'Năng lực và thế mạnh'}
    >
      <img
        src="/page/home/1798204254018_8079729129003750928_8079729129003750928_7f7a8b8c1c03f0ed98a209e79307995a.jpg"
        alt={isEN ? 'Our Capabilities & Strengths' : 'Năng lực và thế mạnh'}
        width={1946}
        height={808}
        className="block h-auto w-full"
        loading="lazy"
        decoding="async"
      />
    </section>
  );
};

export default CapabilitiesImageSection;
