import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBox, FiPackage, FiSend, FiStar } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { getLocalizedField } from '../utils/i18nField';
import { htmlToExcerpt } from '../utils/html';
import placeholderProduct from '../assets/placeholder-product.svg';

/**
 * Bảng danh sách thị trường ứng dụng (trang /{lang}/markets).
 *
 * Thay thế lưới card (MarketCard): mỗi dòng là 1 thị trường, bấm vào dòng
 * sẽ điều hướng tới trang chi tiết thị trường — giống hành vi của card cũ.
 *
 * Desktop hiển thị dạng bảng, mobile chuyển sang card xếp dọc — cùng cách
 * với ProductLineTable / FeaturedProductsTable.
 */

/** Nền gradient dùng khi thị trường không có ảnh. */
const GRADIENTS = [
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-cyan-500 to-sky-600',
  'from-teal-500 to-cyan-600',
  'from-blue-500 to-indigo-600',
  'from-emerald-500 to-green-600',
];

const MarketTable = ({ markets = [], lang = 'vi' }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!markets || markets.length === 0) return null;

  /** Ngành hàng liên kết (MainTree) — có thể là mảng. */
  const getIndustries = (market) => {
    const list = Array.isArray(market.industry)
      ? market.industry.filter(Boolean)
      : market.industry
        ? [market.industry]
        : [];
    return list
      .map((ind) => getLocalizedField(ind, lang, 'name', 'nameEn'))
      .filter(Boolean);
  };

  const getProductCount = (market) =>
    Number.isFinite(market.productCount) ? market.productCount : 0;

  const getAppCount = (market) =>
    Array.isArray(market.applications) ? market.applications.length : 0;

  return (
    <div className="w-full">
      {/* ── Desktop: bảng ─────────────────────────────────────────────── */}
      <div className="hidden md:block overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th
                scope="col"
                className="text-center text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pr-2 w-12"
              >
                <span className="flex flex-col items-center gap-0.5">
                  <FiStar size={13} className="text-amber-500" aria-hidden="true" />
                  {t('market.featuredBadge')}
                </span>
              </th>
              <th
                scope="col"
                className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pr-3 w-12"
              >
                {t('market.table.index')}
              </th>
              <th
                scope="col"
                className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3"
              >
                {t('market.table.market')}
              </th>
              <th
                scope="col"
                className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap"
              >
                {t('market.table.industry')}
              </th>
              <th
                scope="col"
                className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3"
              >
                {t('market.table.description')}
              </th>
              <th
                scope="col"
                className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap"
              >
                {t('market.table.counts')}
              </th>
              <th
                scope="col"
                className="text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pl-3"
              >
                {t('market.table.action')}
              </th>
            </tr>
          </thead>
          <tbody>
            {markets.map((market, index) => {
              const name = getLocalizedField(market, lang, 'title', 'titleEn');
              const description = getLocalizedField(
                market,
                lang,
                'description',
                'descriptionEn'
              );
              const excerpt = htmlToExcerpt(description, 160);
              const industries = getIndustries(market);
              const productCount = getProductCount(market);
              const appCount = getAppCount(market);
              const isFeatured = market.isFeatured === true;

              const detailUrl = `/${lang}/markets/${market._id}`;
              const quoteUrl = `/${lang}/quote?market=${market._id}`;
              const gradient = GRADIENTS[index % GRADIENTS.length];

              return (
                <motion.tr
                  key={market._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
                  onClick={() => navigate(detailUrl)}
                  className="border-b border-gray-100 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <td className="py-3 pr-2 align-middle text-center">
                    {isFeatured ? (
                      <FiStar
                        size={15}
                        className="inline text-amber-500 fill-current"
                        aria-label={t('market.featuredBadge')}
                      />
                    ) : (
                      <span className="text-gray-300" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </td>

                  <td className="py-3 pr-3 align-middle text-xs font-semibold text-slate-400">
                    {String(index + 1).padStart(2, '0')}
                  </td>

                  <td className="py-3 px-3 align-middle">
                    <Link
                      to={detailUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-3 min-w-0 group"
                    >
                      {market.imageUrl ? (
                        <img
                          src={market.imageUrl}
                          alt={name}
                          loading="lazy"
                          className="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.src = placeholderProduct;
                          }}
                        />
                      ) : (
                        <span
                          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0`}
                        >
                          <FiBox size={16} className="text-white/70" />
                        </span>
                      )}
                      <span className="text-sm font-semibold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                        {name}
                      </span>
                    </Link>
                  </td>

                  <td className="py-3 px-3 align-middle">
                    {industries.length > 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary-50 text-[10px] font-medium text-primary">
                        {industries[0]}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>

                  <td className="py-3 px-3 align-middle">
                    {excerpt ? (
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 max-w-[320px]">
                        {excerpt}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        {t('market.noDescription')}
                      </p>
                    )}
                  </td>

                  <td className="py-3 px-3 align-middle whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/85 text-white text-[10px] font-semibold">
                        <FiPackage size={10} />
                        {t('market.productCount', { count: productCount })}
                      </span>
                      {appCount > 0 && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-primary-50 text-primary-700 text-[10px] font-semibold">
                          {t('market.appsCount', { n: appCount })}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 pl-3 align-middle whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(quoteUrl);
                        }}
                        title={t('market.requestQuote')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium bg-slate-900 text-white hover:bg-primary transition-colors whitespace-nowrap flex-shrink-0"
                      >
                        <FiSend size={11} className="flex-shrink-0" />
                        <span className="whitespace-nowrap">
                          {t('market.requestQuote')}
                        </span>
                      </button>
                      <Link
                        to={detailUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors whitespace-nowrap flex-shrink-0"
                      >
                        <FiBox size={11} className="flex-shrink-0" />
                        <span className="whitespace-nowrap">
                          {t('market.viewDetails')}
                        </span>
                      </Link>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── Mobile: card ───────────────────────────────────────────────── */}
      <div className="md:hidden space-y-3">
        {markets.map((market, index) => {
          const name = getLocalizedField(market, lang, 'title', 'titleEn');
          const description = getLocalizedField(
            market,
            lang,
            'description',
            'descriptionEn'
          );
          const excerpt = htmlToExcerpt(description, 120);
          const industries = getIndustries(market);
          const productCount = getProductCount(market);
          const appCount = getAppCount(market);
          const isFeatured = market.isFeatured === true;

          const detailUrl = `/${lang}/markets/${market._id}`;
          const quoteUrl = `/${lang}/quote?market=${market._id}`;
          const gradient = GRADIENTS[index % GRADIENTS.length];

          return (
            <motion.div
              key={market._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
              className="border border-gray-100 rounded-xl p-3.5 bg-white"
            >
              <div className="flex items-start gap-3">
                <Link
                  to={detailUrl}
                  className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0"
                >
                  {market.imageUrl ? (
                    <img
                      src={market.imageUrl}
                      alt={name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = placeholderProduct;
                      }}
                    />
                  ) : (
                    <span
                      className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}
                    >
                      <FiBox size={16} className="text-white/70" />
                    </span>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {isFeatured && (
                      <FiStar
                        size={13}
                        className="text-amber-500 fill-current flex-shrink-0"
                        aria-label={t('market.featuredBadge')}
                      />
                    )}
                    <Link
                      to={detailUrl}
                      className="block text-sm font-semibold text-slate-900 hover:text-primary transition-colors line-clamp-2"
                    >
                      {name}
                    </Link>
                  </div>

                  {industries.length > 0 && (
                    <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full bg-primary-50 text-[10px] font-medium text-primary">
                      {industries[0]}
                    </span>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-semibold">
                      <FiPackage size={9} />
                      {t('market.productCount', { count: productCount })}
                    </span>
                    {appCount > 0 && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-primary-50 text-primary-700 text-[10px] font-semibold">
                        {t('market.appsCount', { n: appCount })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {excerpt && (
                <p className="mt-3 text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {excerpt}
                </p>
              )}

              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate(quoteUrl);
                  }}
                  title={t('market.requestQuote')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg bg-slate-900 text-white hover:bg-primary transition-colors whitespace-nowrap"
                >
                  <FiSend size={12} />
                  {t('market.requestQuote')}
                </button>
                <Link
                  to={detailUrl}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                >
                  <FiBox size={12} />
                  {t('market.viewDetails')}
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default MarketTable;