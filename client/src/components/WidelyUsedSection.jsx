import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiImage } from 'react-icons/fi';
import SectionHeader, { HOME_HEADER_PROPS } from './SectionHeader';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SUPPORTED_LOCALES } from '../i18n';
import useHomeSection from '../hooks/useHomeSection';

/**
 * WidelyUsedSection - lưới ứng dụng "Widely used in" trên trang chủ.
 *
 * Dữ liệu lấy từ /public/site-config (quản lý tại Admin > Widely used in).
 * Mỗi ô gồm ảnh tròn, tên ứng dụng và mô tả ngắn. Nếu admin nhập link chuyển
 * trang, bấm vào ô sẽ điều hướng tới link đó (đường dẫn nội bộ dùng router,
 * link ngoài mở tab mới). Desktop hiển thị lưới nhiều cột; mobile là dải vuốt
 * ngang (scroll-snap).
 */

// Hiệu ứng trượt lên nhẹ nhàng, so le từng ô khi section lọt vào khung nhìn.
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const WidelyUsedItem = ({ item, className = '' }) => {
  const link = (item.linkUrl || '').trim();
  const isInternal = link.startsWith('/') && !link.startsWith('//');

  const content = (
    <>
      <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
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
        <p
          className={`mt-4 flex items-center justify-center gap-1 text-base font-bold text-primary leading-snug line-clamp-2 ${
            link ? 'group-hover:underline' : ''
          }`}
        >
          <span>{item.title}</span>
          {link && <FiArrowUpRight size={14} className="shrink-0" />}
        </p>
      )}
      {item.description && (
        <p className="mt-1.5 text-sm text-slate-500 leading-relaxed line-clamp-2 max-w-[220px]">
          {item.description}
        </p>
      )}
    </>
  );

  const innerClass = 'group flex w-full flex-col items-center text-center';

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4 }}
      className={`flex flex-col items-center text-center ${className}`}
    >
      {isInternal ? (
        <Link to={link} className={innerClass}>
          {content}
        </Link>
      ) : link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className={innerClass}
        >
          {content}
        </a>
      ) : (
        <div className={innerClass}>{content}</div>
      )}
    </motion.div>
  );
};

const WidelyUsedSection = () => {
  const { i18n } = useTranslation();
  const { widelyUsed = [] } = useSiteConfig();
  const section = useHomeSection('widelyUsed');
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const isEN = lang === 'en';

  const items = (widelyUsed || []).filter((it) => it && it.title);

  if (!section.enabled) return null;
  if (items.length === 0) return null;

  return (
    <section className="bg-[#F7F8F4] py-14 md:py-8 lg:py-16">
      <div className="container-page">
        <SectionHeader
          eyebrow={isEN ? 'Applications' : 'Ứng dụng'}
          title={section.title || (isEN ? 'Widely used in' : 'Ứng dụng rộng rãi')}
          subtitle={
            section.subtitle ||
            (isEN
              ? 'Our products are used across coatings, printing inks, adhesives and rubber processing.'
              : 'Sản phẩm được ứng dụng rộng rãi trong sơn, mực in, keo dán và chế biến cao su.')
          }
          {...HOME_HEADER_PROPS}
        />

        {/* Desktop: lưới 5 cột, tự xuống hàng */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="hidden md:flex flex-wrap justify-center gap-x-8 gap-y-10"
        >
          {items.map((item) => (
            <WidelyUsedItem
              key={item._id || item.title}
              item={item}
              className="w-40 lg:w-44"
            />
          ))}
        </motion.div>

        {/* Mobile: dải vuốt ngang */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <WidelyUsedItem
              key={item._id || item.title}
              item={item}
              className="snap-center shrink-0 w-[42%]"
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WidelyUsedSection;
