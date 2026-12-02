import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBox, FiFileText, FiLayers } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { getLocalizedField } from '../utils/i18nField';
import { htmlToExcerpt } from '../utils/html';
import placeholderProduct from '../assets/placeholder-product.svg';

/**
 * Bảng danh sách "sản phẩm chính" (product line / danh mục sản phẩm).
 *
 * Thay thế lưới card (ProductLineCard): mỗi dòng là 1 product line, bấm vào
 * dòng sẽ điều hướng tới trang chi tiết, nơi liệt kê các SKU bên trong.
 *
 * Desktop hiển thị dạng bảng, mobile chuyển sang card xếp dọc — cùng cách
 * với SkuTable / FeaturedProductsTable.
 */
const ProductLineTable = ({ groups = [], lang = 'vi' }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!groups || groups.length === 0) return null;

  return (
    <div className="w-full">
      {/* ── Desktop: bảng ─────────────────────────────────────────────── */}
      <div className="hidden md:block overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pr-3 w-12">
                #
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3">
                {t('product.table.productLine')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3">
                {t('product.description')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap">
                {t('product.table.skuCount')}
              </th>
              <th className="text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pl-3">
                {t('product.skuActions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group, index) => {
              const line = group?.line;
              if (!line) return null;

              const name = getLocalizedField(line, lang, 'name', 'nameEn');
              const description = getLocalizedField(line, lang, 'description', 'descriptionEn');
              const excerpt = htmlToExcerpt(description, 160);

              const detailUrl = `/${lang}/categories/${line._id}`;
              const quoteUrl = `/${lang}/quote?line=${line._id}`;

              const matched = group.skuCount ?? 0;
              const total = group.totalSkuCount;
              const hasTotal = typeof total === 'number' && total > matched;

              return (
                <motion.tr
                  key={line._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
                  onClick={() => navigate(detailUrl)}
                  className="border-b border-gray-100 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <td className="py-3 pr-3 align-middle text-xs font-semibold text-slate-400">
                    {String(index + 1).padStart(2, '0')}
                  </td>

                  <td className="py-3 px-3 align-middle">
                    <Link
                      to={detailUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-3 min-w-0 group"
                    >
                      <img
                        src={line.imageUrl || placeholderProduct}
                        alt={name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = placeholderProduct;
                        }}
                        className="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                      />
                      <span className="text-sm font-semibold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                        {name}
                      </span>
                    </Link>
                  </td>

                  <td className="py-3 px-3 align-middle">
                    {excerpt ? (
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 max-w-[380px]">
                        {excerpt}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        {t('product.noDescription')}
                      </p>
                    )}
                  </td>

                  <td className="py-3 px-3 align-middle whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/85 text-white text-[10px] font-semibold">
                      <FiLayers size={10} />
                      {t('product.skuCount', { n: matched })}
                    </span>
                    {hasTotal && (
                      <span className="ml-1.5 text-[11px] text-slate-400">
                        {t('product.table.skuCountOf', { matched, total })}
                      </span>
                    )}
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
                        title={t('product.requestQuote')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium bg-slate-900 text-white hover:bg-primary transition-colors whitespace-nowrap flex-shrink-0"
                      >
                        <FiFileText size={11} className="flex-shrink-0" />
                        <span className="whitespace-nowrap">{t('product.requestQuote')}</span>
                      </button>
                      <Link
                        to={detailUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors whitespace-nowrap flex-shrink-0"
                      >
                        <FiBox size={11} className="flex-shrink-0" />
                        <span className="whitespace-nowrap">{t('product.viewDetails')}</span>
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
        {groups.map((group, index) => {
          const line = group?.line;
          if (!line) return null;

          const name = getLocalizedField(line, lang, 'name', 'nameEn');
          const description = getLocalizedField(line, lang, 'description', 'descriptionEn');
          const excerpt = htmlToExcerpt(description, 120);
          const detailUrl = `/${lang}/categories/${line._id}`;
          const quoteUrl = `/${lang}/quote?line=${line._id}`;

          return (
            <motion.div
              key={line._id}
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
                  <img
                    src={line.imageUrl || placeholderProduct}
                    alt={name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = placeholderProduct;
                    }}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={detailUrl}
                    className="block text-sm font-semibold text-slate-900 hover:text-primary transition-colors line-clamp-2"
                  >
                    {name}
                  </Link>
                  <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-semibold">
                    <FiLayers size={9} />
                    {t('product.skuCount', { n: group.skuCount ?? 0 })}
                  </span>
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
                  title={t('product.requestQuote')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg bg-slate-900 text-white hover:bg-primary transition-colors whitespace-nowrap"
                >
                  <FiFileText size={12} />
                  {t('product.requestQuote')}
                </button>
                <Link
                  to={detailUrl}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                >
                  <FiBox size={12} />
                  {t('product.viewDetails')}
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductLineTable;
