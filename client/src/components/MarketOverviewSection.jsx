import { useTranslation } from 'react-i18next';
import MarketSectionHeading from './MarketSectionHeading';
import { sanitizeHtml } from '../utils/sanitize';

/**
 * Mục "01 / OVERVIEW": ảnh tròn bên trái + đoạn giới thiệu + mô tả.
 */
const MarketOverviewSection = ({ imageUrl, title, introduction, description }) => {
  const { t } = useTranslation();
  const hasIntro = Boolean(introduction && introduction.trim());

  return (
    <section
      id="market-overview"
      aria-labelledby="market-overview-title"
      className="container-page py-10 md:py-14 scroll-mt-24"
    >
      <div id="market-overview-title">
        <MarketSectionHeading
          index={1}
          label={t('market.sections.overview')}
          title={title}
        />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[220px_1fr] md:gap-10 md:items-start">
        {imageUrl && (
          <div className="mx-auto md:mx-0 w-44 h-44 md:w-56 md:h-56 rounded-full overflow-hidden ring-8 ring-primary-50 bg-gray-100 flex-shrink-0">
            <img
              src={imageUrl}
              alt={title || ''}
              loading="lazy"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}

        <div className="min-w-0 space-y-4">
          {hasIntro && (
            <div
              className="prose prose-base max-w-none text-slate-700 leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(introduction) }}
            />
          )}
          {description && (
            <div
              className="prose prose-base max-w-none text-slate-600 leading-relaxed border-l-4 border-primary-200 pl-4 [&_p]:mb-3 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default MarketOverviewSection;
