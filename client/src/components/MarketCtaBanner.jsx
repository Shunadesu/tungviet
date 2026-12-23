import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiSend, FiArrowRight } from 'react-icons/fi';

/**
 * Khối CTA xanh đậm cuối các mục giới thiệu: "Cần giải pháp riêng?" + liên hệ.
 */
const MarketCtaBanner = ({ marketId, marketName, lang }) => {
  const { t } = useTranslation();

  return (
    <section className="container-page pb-10 md:pb-14">
      <div className="relative overflow-hidden rounded-2xl bg-primary-900 px-6 py-8 md:px-10 md:py-12 text-white">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-3xl pointer-events-none"
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-xl md:text-2xl font-bold leading-snug">
              {t('market.ctaBanner.title')}
            </h2>
            <p className="mt-2 text-sm text-white/75 leading-relaxed">
              {t('market.ctaBanner.subtitle', {
                market: marketName || '',
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <Link
              to={`/${lang}/quote${marketId ? `?market=${marketId}` : ''}`}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-primary hover:bg-white/90 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-900"
            >
              <FiSend size={14} aria-hidden="true" />
              {t('market.ctaBanner.cta')}
            </Link>
            <Link
              to={`/${lang}/products`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-white/85 hover:text-white transition-colors"
            >
              {t('market.ctaBanner.secondary')}
              <FiArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketCtaBanner;
