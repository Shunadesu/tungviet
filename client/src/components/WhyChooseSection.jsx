import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiImage } from 'react-icons/fi';
import SectionHeader, { HOME_HEADER_PROPS } from './SectionHeader';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SUPPORTED_LOCALES } from '../i18n';
import useHomeSection from '../hooks/useHomeSection';

/**
 * WhyChooseSection - section "Why choose Tung Viet" trên trang chủ.
 *
 * Dữ liệu lấy từ /public/site-config (quản lý tại Admin > Why choose Tung Viet).
 * Mỗi mục gồm ảnh tròn, tiêu đề và mô tả ngắn. Desktop: các vòng tròn so le
 * dọc. Mobile: lưới 2 cột. Mô tả luôn hiển thị ở mọi kích thước màn hình.
 */

// Độ lệch dọc so le cho từng vòng tròn trên desktop (theo ảnh mẫu).
const DESKTOP_OFFSETS = ['lg:mt-0', 'lg:mt-16', 'lg:mt-6', 'lg:mt-20'];

// Hiệu ứng trượt lên nhẹ nhàng, so le từng mục khi section lọt vào khung nhìn.
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const WhyChooseItem = ({ item, index }) => (
  <motion.div
    variants={itemVariants}
    whileHover={{ y: -4 }}
    className={`group flex flex-col items-center text-center ${DESKTOP_OFFSETS[index % DESKTOP_OFFSETS.length] || ''}`}
  >
    <div className="w-32 h-32 md:w-40 md:h-40 lg:w-44 lg:h-44 rounded-full overflow-hidden bg-[#E4E9E5] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-[1.03]">
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt={item.title || ''}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        <div className="flex flex-col items-center gap-1.5 text-slate-400">
          <FiImage size={22} />
          <span className="text-[11px] tracking-[0.2em] uppercase">Photo</span>
        </div>
      )}
    </div>

    {item.title && (
      <p className="mt-4 max-w-[220px] text-base md:text-lg font-bold text-primary leading-snug">
        {item.title}
      </p>
    )}

    {item.description && (
      <p className="mt-1.5 max-w-[220px] text-sm text-slate-500 leading-relaxed">
        {item.description}
      </p>
    )}
  </motion.div>
);

const WhyChooseSection = () => {
  const { i18n } = useTranslation();
  const { whyChoose = [] } = useSiteConfig();
  const section = useHomeSection('whyChoose');
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const isEN = lang === 'en';

  const items = (whyChoose || []).filter((it) => it && it.title);

  if (!section.enabled) return null;
  if (items.length === 0) return null;

  return (
    <section className="bg-white py-14 md:py-8 lg:py-16">
      <div className="container-page">
        <SectionHeader
          title={section.title || (isEN ? 'Why choose Tung Viet' : 'Vì sao chọn Tùng Việt')}
          subtitle={
            section.subtitle ||
            (isEN
              ? 'A well-controlled system, stable quality and the flexibility to tailor products to your needs.'
              : 'Hệ thống kiểm soát chặt chẽ, chất lượng ổn định và khả năng tùy chỉnh sản phẩm theo nhu cầu.')
          }
          {...HOME_HEADER_PROPS}
        />

        {/* Desktop: các vòng tròn so le */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="hidden md:flex flex-wrap justify-center lg:justify-between gap-x-8 gap-y-10 lg:px-6"
        >
          {items.map((item, index) => (
            <WhyChooseItem
              key={item._id || `${item.title}-${index}`}
              item={item}
              index={index}
            />
          ))}
        </motion.div>

        {/* Mobile: lưới 2 cột, không lệch dọc */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="grid grid-cols-2 gap-x-4 gap-y-8 md:hidden"
        >
          {items.map((item, index) => (
            <WhyChooseItem
              key={item._id || `${item.title}-${index}`}
              item={item}
              index={index}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
