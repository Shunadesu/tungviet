import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiChevronDown,
  FiArrowRight,
  FiPackage,
  FiExternalLink,
  FiList,
} from 'react-icons/fi';
import { getLocalizedField } from '../utils/i18nField';
import { htmlToExcerpt } from '../utils/html';
import { sanitizeHtml } from '../utils/sanitize';

/**
 * Một dòng accordion dùng chung cho Ứng dụng và Công nghệ của trang thị trường.
 * Khi mở sẽ hiển thị mô tả và danh sách "Related Product Lines".
 */
const MarketAccordionItem = ({
  item,
  index,
  lang,
  isOpen,
  onToggle,
  onShowProducts,
  onOpenDetails,
  showDetailsButton = true,
}) => {
  const { t } = useTranslation();
  const title = getLocalizedField(item, lang, 'title', 'titleEn') || '';
  const description = getLocalizedField(item, lang, 'description', 'descriptionEn');
  const excerpt = htmlToExcerpt(description, 220);

  const productLines = (Array.isArray(item.productLineEntries)
    ? item.productLineEntries
    : []
  )
    .map((entry) => {
      const line = entry?.productLineId;
      if (!line || !line._id) return null;
      return {
        _id: line._id,
        name: getLocalizedField(line, lang, 'name', 'nameEn') || '',
        description:
          entry.description ||
          getLocalizedField(line, lang, 'description', 'descriptionEn') ||
          '',
      };
    })
    .filter(Boolean);

  const productCount = Number.isFinite(item.productCount) ? item.productCount : 0;
  const panelId = `market-acc-${item._id || index}-panel`;
  const buttonId = `market-acc-${item._id || index}-button`;

  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="group w-full flex items-center gap-3 md:gap-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset rounded-md"
        >
          <span className="w-14 h-14 md:w-16 md:h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 ring-1 ring-gray-100">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span className="w-full h-full flex items-center justify-center text-gray-300">
                <FiPackage size={18} />
              </span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-2">
              <span className="text-[11px] font-mono text-gray-400">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-base md:text-lg font-semibold text-slate-900 leading-snug">
                {title}
              </span>
            </span>
            {!isOpen && excerpt && (
              <span className="mt-1 block text-xs md:text-sm text-slate-500 line-clamp-1">
                {excerpt}
              </span>
            )}
          </span>

          {productCount > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-medium text-primary-700 flex-shrink-0">
              <FiPackage size={10} />
              {productCount}
            </span>
          )}

          <FiChevronDown
            size={18}
            aria-hidden="true"
            className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div className="pb-5 pl-0 md:pl-[84px] pr-1">
              {description && (
                <div
                  className="prose prose-sm max-w-none text-slate-600 leading-relaxed [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }}
                />
              )}

              {productLines.length > 0 && (
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-2 flex items-center gap-1.5">
                    <FiList size={11} />
                    {t('market.accordion.relatedProductLines')}
                  </p>
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
                    {productLines.map((line) => (
                      <li
                        key={String(line._id)}
                        className="flex items-center gap-3 px-3 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-800 truncate">
                            {line.name}
                          </p>
                          {line.description && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {line.description}
                            </p>
                          )}
                        </div>
                        <Link
                          to={`/${lang}/categories/${line._id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-700 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                        >
                          {t('market.accordion.explore')}
                          <FiArrowRight size={12} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {productCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onShowProducts?.(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <FiPackage size={12} />
                    {t('market.accordion.viewProducts')}
                  </button>
                )}
                {showDetailsButton && (
                  <button
                    type="button"
                    onClick={() => onOpenDetails?.(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary transition-colors"
                  >
                    <FiExternalLink size={12} />
                    {t('market.table.details')}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MarketAccordionItem;
