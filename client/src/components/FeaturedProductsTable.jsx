import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiDownload, FiFileText } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import placeholderProduct from '../assets/placeholder-product.svg';
import { useTdsDownload } from '../hooks/useTdsDownload';

/**
 * FeaturedProductsTable - bảng danh sách sản phẩm nổi bật.
 *
 * Thay thế carousel cũ: không có nút chuyển (navigation) / phân trang
 * (pagination) / autoplay. Sản phẩm hiển thị dạng bảng, xếp đúng thứ tự
 * mà admin đã sắp xếp (displayOrder tăng dần).
 *
 * Cột đầu tiên đánh dấu sao cho sản phẩm được gắn cờ nổi bật.
 * Desktop hiển thị dạng bảng, mobile chuyển sang card xếp dọc.
 */
const formatPrice = (product, lang) => {
  if (product.priceVisible === false) return null;
  if (typeof product.price !== 'number' || product.price <= 0) return null;
  return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(product.price);
};

const FeaturedProductsTable = ({ products = [], lang = 'vi' }) => {
  const { t } = useTranslation();
  const { download: downloadTds } = useTdsDownload();
  const navigate = useNavigate();

  if (!products || products.length === 0) return null;

  return (
    <div className="w-full">
      {/* ── Desktop: bảng ─────────────────────────────────────────────── */}
      <div className="hidden md:block overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-center text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pr-2 w-20">
                <span className="flex flex-col items-center gap-0.5">
                  <FiStar size={13} className="text-amber-500" aria-hidden="true" />
                  {t('product.featuredFlag')}
                </span>
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pr-3 w-12">
                #
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3">
                {t('product.productCode')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3">
                {t('product.productName')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap">
                {t('product.softeningPoint')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap">
                {t('product.color')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap">
                {t('product.price')}
              </th>
              <th className="text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pl-3">
                {t('product.skuActions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => {
              const priceLabel = formatPrice(product, lang);
              const isFeatured = product.isFeatured === true;
              return (
                <motion.tr
                  key={product._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
                  onClick={() => navigate(`/${lang}/products/${product._id}`)}
                  className="border-b border-gray-100 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <td className="py-3 pr-2 align-middle text-center">
                    {isFeatured ? (
                      <FiStar
                        size={15}
                        className="inline text-amber-500 fill-current"
                        aria-label={t('product.featuredFlag')}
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
                      to={`/${lang}/products/${product._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2.5 min-w-0 group"
                    >
                      <img
                        src={product.imageUrl || placeholderProduct}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = placeholderProduct;
                        }}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                      />
                      <span className="font-mono text-xs font-semibold text-slate-900 group-hover:text-primary transition-colors">
                        {product.productCode || '—'}
                      </span>
                    </Link>
                  </td>
                  <td className="py-3 px-3 align-middle">
                    <Link
                      to={`/${lang}/products/${product._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="block text-sm text-slate-800 hover:text-primary transition-colors font-medium whitespace-nowrap"
                    >
                      {product.name}
                    </Link>
                  </td>
                  <td className="py-3 px-3 align-middle text-xs text-slate-600 whitespace-nowrap">
                    {product.softeningPoint || '—'}
                  </td>
                  <td className="py-3 px-3 align-middle text-xs text-slate-600 whitespace-nowrap">
                    {product.color || '—'}
                  </td>
                  <td className="py-3 px-3 align-middle text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {priceLabel || (
                      <span className="font-normal text-primary">
                        {t('product.contactUs')}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pl-3 align-middle whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      {product.tdsUrl && (
                        <a
                          href={product.tdsUrl}
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadTds(e, { productId: product._id, tdsUrl: product.tdsUrl });
                          }}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={t('product.downloadTds')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-accent/10 text-accent hover:bg-accent hover:text-white transition-colors whitespace-nowrap flex-shrink-0"
                        >
                          <FiDownload size={11} />
                          TDS
                        </a>
                      )}
                      <Link
                        to={`/${lang}/quote?product=${product._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-slate-900 text-white hover:bg-primary transition-colors whitespace-nowrap flex-shrink-0"
                      >
                        <FiFileText size={11} className="flex-shrink-0" />
                        <span className="whitespace-nowrap">{t('product.requestQuote')}</span>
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
        {products.map((product, index) => {
          const priceLabel = formatPrice(product, lang);
          const isFeatured = product.isFeatured === true;
          return (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
              className="border border-gray-100 rounded-xl p-3.5 bg-white"
            >
              <div className="flex items-start gap-3">
                <Link
                  to={`/${lang}/products/${product._id}`}
                  className="w-14 h-14 rounded-lg object-cover bg-gray-100 flex-shrink-0 overflow-hidden"
                >
                  <img
                    src={product.imageUrl || placeholderProduct}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = placeholderProduct;
                    }}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {isFeatured && (
                      <FiStar
                        size={13}
                        className="text-amber-500 fill-current flex-shrink-0"
                        aria-label={t('product.featuredFlag')}
                      />
                    )}
                    <span className="inline-block font-mono text-[11px] font-semibold text-primary bg-primary-50 px-1.5 py-0.5 rounded">
                      {product.productCode || '—'}
                    </span>
                  </div>
                  <Link
                    to={`/${lang}/products/${product._id}`}
                    className="block text-sm font-medium text-slate-900 hover:text-primary transition-colors mt-1"
                  >
                    {product.name}
                  </Link>
                </div>
              </div>

              {(product.softeningPoint || product.color) && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {product.softeningPoint && (
                    <span className="text-[11px] text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md">
                      {t('product.softeningPoint')}: {product.softeningPoint}
                    </span>
                  )}
                  {product.color && (
                    <span className="text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      {t('product.color')}: {product.color}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-gray-100">
                <span className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {priceLabel || (
                    <span className="font-normal text-primary">{t('product.contactUs')}</span>
                  )}
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {product.tdsUrl && (
                    <a
                      href={product.tdsUrl}
                      onClick={(e) => downloadTds(e, { productId: product._id, tdsUrl: product.tdsUrl })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-accent/10 text-accent"
                    >
                      <FiDownload size={11} />
                      TDS
                    </a>
                  )}
                  <Link
                    to={`/${lang}/quote?product=${product._id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-slate-900 text-white hover:bg-primary whitespace-nowrap flex-shrink-0"
                  >
                    <FiFileText size={11} className="flex-shrink-0" />
                    <span className="whitespace-nowrap">{t('product.requestQuote')}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default FeaturedProductsTable;
