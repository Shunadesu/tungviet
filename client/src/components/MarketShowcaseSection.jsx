import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiBox } from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { getLocalizedField } from '../utils/i18nField';
import { sanitizeHtml } from '../utils/sanitize';
import { SUPPORTED_LOCALES } from '../i18n';
import SectionHeader from './SectionHeader';
import useHomeSection from '../hooks/useHomeSection';

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

const GRADIENTS = [
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-cyan-500 to-sky-600',
  'from-teal-500 to-cyan-600',
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-green-600',
];

const MarketCard = ({ market, lang, isEN, index }) => {
  const [imageError, setImageError] = useState(false);

  const title = getLocalizedField(market, lang, 'title', 'titleEn');
  const description =
    market.description ||
    getLocalizedField(market.introductions, lang, 'vi', 'en');

  const isDark = index === 0;
  const gradient = GRADIENTS[index % GRADIENTS.length];

  return (
    <Link
      to={`/${lang}/markets/${market._id}`}
      className={`group flex h-full items-start gap-3 rounded-2xl p-4 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        isDark
          ? 'bg-primary text-white shadow-sm hover:bg-primary-700'
          : 'border border-slate-200 bg-white text-slate-900 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card'
      }`}
    >
      {market.imageUrl && !imageError ? (
        <img
          src={market.imageUrl}
          alt={title}
          loading="lazy"
          onError={() => setImageError(true)}
          className={`h-12 w-12 shrink-0 rounded-xl object-cover ${
            isDark ? 'ring-1 ring-white/25' : 'bg-primary-50'
          }`}
        />
      ) : (
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} ${
            isDark ? 'ring-1 ring-white/25' : ''
          }`}
        >
          <FiBox size={18} className="text-white/85" />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold leading-snug line-clamp-2">
            {title}
          </h3>
          <FiArrowUpRight
            size={14}
            className={`mt-0.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
              isDark ? 'text-white/70' : 'text-slate-300 group-hover:text-primary'
            }`}
          />
        </div>

        {description && (
          <div
            className={`mt-1 text-[11px] leading-relaxed line-clamp-2 [&_p]:m-0 [&_p+p]:mt-1 [&_ul]:list-disc [&_ul]:pl-4 ${
              isDark ? 'text-white/80' : 'text-slate-500'
            }`}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }}
          />
        )}

        <span
          className={`mt-2 inline-flex items-center text-[11px] font-semibold ${
            isDark ? 'text-white' : 'text-primary'
          }`}
        >
          {isEN ? 'Explore' : 'Khám phá'}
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
        // Server đã sắp xếp { isFeatured: -1, order: 1, title: 1 }.
        const data = Array.isArray(r.data?.data) ? r.data.data : [];
        setItems(data);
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
    <section className="bg-white py-10 md:py-12 lg:py-14">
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
          className="mb-6 md:mb-8"
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[112px] rounded-2xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
          >
            {items.map((m, idx) => (
              <motion.div key={m._id} variants={cardVariants}>
                <MarketCard market={m} lang={lang} isEN={isEN} index={idx} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default MarketShowcaseSection;
