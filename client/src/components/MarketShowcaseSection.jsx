import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { getLocalizedField } from '../utils/i18nField';
import { sanitizeHtml } from '../utils/sanitize';
import { SUPPORTED_LOCALES } from '../i18n';
import SectionHeader from './SectionHeader';
import useHomeSection from '../hooks/useHomeSection';

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

const MarketCard = ({ market, lang, isEN, index }) => {
  const [imageError, setImageError] = useState(false);

  const title = getLocalizedField(market, lang, 'title', 'titleEn');
  const description =
    market.description ||
    getLocalizedField(market.introductions, lang, 'vi', 'en');

  const isDark = index === 0;

  return (
    <Link
      to={`/${lang}/markets/${market._id}`}
      className={`group relative flex min-h-[420px] flex-col overflow-hidden rounded-3xl p-6 md:p-8 lg:p-10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        isDark
          ? 'bg-primary text-white hover:bg-primary-light'
          : 'bg-white text-slate-900 border border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="max-w-[58%] text-2xl md:text-3xl font-bold leading-tight line-clamp-2">
          {title}
        </h3>

        <div className="relative shrink-0 w-28 h-28 md:w-36 md:h-36 lg:w-48 lg:h-48 overflow-hidden rounded-full bg-primary-50">
          {market.imageUrl && !imageError ? (
            <img
              src={market.imageUrl}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-primary/60">
              Product photo
            </div>
          )}
        </div>
      </div>

      {description && (
        <div
          className={`mt-6 text-sm md:text-base leading-relaxed line-clamp-4 [&_p]:m-0 [&_p+p]:mt-2 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 ${
            isDark ? 'text-white/85' : 'text-slate-600'
          }`}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }}
        />
      )}

      <div className="mt-auto pt-7">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F6E7C1] px-5 py-2.5 text-sm font-semibold text-primary-900 transition-colors group-hover:bg-[#F0DCA6]">
          {isEN ? 'Explore' : 'Khám phá'}
          <FiArrowUpRight size={16} />
        </span>
      </div>
    </Link>
  );
};

const MarketShowcaseSection = () => {
  const { i18n } = useTranslation();
  const isEN = i18n.language === 'en';
  const section = useHomeSection('markets');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Resolve lang from URL
  const pathname = window.location?.pathname || '';
  const seg = pathname.split('/').filter(Boolean)[0];
  const lang = SUPPORTED_LOCALES.includes(seg) ? seg : 'vi';

  useEffect(() => {
    let mounted = true;
    publicApi
      .getMarketTrees({ lang })
      .then((r) => {
        if (!mounted) return;
        // Server đã sort { isFeatured: -1, order: 1, title: 1 }:
        // 2 thị trường "Nổi bật" đầu tiên lên thẻ.
        const data = Array.isArray(r.data?.data) ? r.data.data : [];
        setItems(data.slice(0, 2));
      })
      .catch((err) => {
        console.warn('[MarketShowcaseSection] getMarketTrees failed:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [lang]);

  if (!section.enabled) return null;
  if (!loading && items.length === 0) return null;

  return (
    <section className="bg-white py-14 md:py-8 lg:py-16">
      <div className="container-page">
        <SectionHeader
          eyebrow={isEN ? 'Markets' : 'Thị trường'}
          title={section.title || (isEN ? 'Explore Our Markets' : 'Khám phá các thị trường')}
          subtitle={
            section.subtitle ||
            (isEN
              ? 'Discover the diverse markets we serve and the unique solutions tailored for each.'
              : 'Tìm hiểu các thị trường đa dạng mà chúng tôi phục vụ cùng những giải pháp phù hợp cho từng lĩnh vực.')
          }
          align="left"
          className="mb-10 md:mb-12"
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="min-h-[420px] rounded-3xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <motion.div
            className={`grid grid-cols-1 gap-4 md:gap-6 ${
              items.length === 1 ? 'lg:grid-cols-1' : 'lg:grid-cols-2'
            }`}
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
          >
            {items.map((m, idx) => (
              <motion.div key={m._id} variants={cardVariants}>
                <MarketCard market={m} lang={lang} isEN={isEN} index={idx} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* View all link */}
        {/* {!loading && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-10 md:mt-12"
          >
            <Link
              to={`/${lang}/markets`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-700 transition-colors group"
            >
              {isEN ? 'View all markets' : 'Xem tất cả thị trường'}
              <FiArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>
        )} */}
      </div>
    </section>
  );
};

export default MarketShowcaseSection;
