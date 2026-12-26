import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiDownload, FiFileText } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import placeholderProduct from '../assets/placeholder-product.svg';
import { useTdsDownload } from '../hooks/useTdsDownload';

/**
 * Bảng danh sách SKU của một "sản phẩm chính" (product line).
 *
 * Mỗi dòng là 1 SKU (product) với mã sản phẩm riêng. Desktop hiển thị dạng
 * bảng, mobile chuyển sang dạng card xếp dọc.
 *
 * Cột thông số:
 *  - Nếu truyền `columns` (danh sách cột do Admin cấu hình ở "Cột thông số
 *    sản phẩm"), bảng render đúng các cột đó, đọc giá trị từ
 *    `attributes[key]` hoặc field trực tiếp trên product.
 *  - Nếu không truyền `columns`, fallback về 3 thông số cố định
 *    (điểm làm mềm / chỉ số axit / màu sắc).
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

const LEGACY_SPECS = [
  { key: 'softeningPoint', labelKey: 'product.softeningPoint' },
  { key: 'acidValue', labelKey: 'product.acidValue' },
  { key: 'color', labelKey: 'product.color' },
];

/**
 * Admin có thể nhập tên cột / đơn vị kèm HTML (ví dụ `<p></p>`, `&nbsp;`).
 * Cần bỏ thẻ và giải mã entity trước khi đưa vào ô bảng.
 */
const stripHtml = (value) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
};

const readSpecValue = (product, key) => {
  const value = product?.attributes?.[key] ?? product?.[key];
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return '';
  return String(value).trim();
};

/** Ghép giá trị thông số với đơn vị tính (nếu cột có cấu hình `unit`). */
const formatSpecValue = (product, spec) => {
  const value = readSpecValue(product, spec.key);
  if (!value) return '';
  return spec.unit ? `${value} ${spec.unit}` : value;
};

const SkuTable = ({ skus = [], lang = 'vi', columns = [], compact = false }) => {
  const { t } = useTranslation();
  const { download: downloadTds } = useTdsDownload();
  const navigate = useNavigate();

  if (!skus.length) return null;

  const activeColumns = (Array.isArray(columns) ? columns : []).filter(
    (column) => column && column.isActive !== false && column.key
  );

  // Nhãn hiển thị của từng cột thông số. Chế độ `compact` (danh sách SKU) bỏ
  // hết thông số kỹ thuật và cột giá — chỉ giữ mã, tên, thao tác; thông số
  // đầy đủ nằm ở trang chi tiết sản phẩm.
  const specs = compact
    ? []
    : activeColumns.length
      ? activeColumns.map((column) => ({
          key: column.key,
          label: stripHtml(lang === 'en' ? column.nameEn || column.name : column.name),
          unit: stripHtml(column.unit || ''),
        }))
      : LEGACY_SPECS.map((spec) => ({ key: spec.key, label: t(spec.labelKey), unit: '' }));

  return (
    <div className="w-full">
      {/* ── Desktop: bảng ─────────────────────────────────────────────── */}
      <div className="hidden md:block overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pr-3">
                {t('product.skuCode')}
              </th>
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3">
                {t('product.skuName')}
              </th>
              {specs.map((spec) => (
                <th
                  key={spec.key}
                  className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap"
                >
                  {spec.label}
                </th>
              ))}
              {!compact && (
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 whitespace-nowrap">
                  {t('product.price')}
                </th>
              )}
              <th className="text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 py-3 pl-3">
                {t('product.skuActions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {skus.map((sku, index) => {
              const priceLabel = compact ? null : formatPrice(sku, lang);
              return (
                <motion.tr
                  key={sku._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
                  onClick={() => navigate(`/${lang}/products/${sku._id}`)}
                  className="border-b border-gray-100 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <td className="py-3 pr-3 align-middle">
                    <Link
                      to={`/${lang}/products/${sku._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2.5 min-w-0 group"
                    >
                      {!compact && (
                        <img
                          src={sku.imageUrl || placeholderProduct}
                          alt={sku.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = placeholderProduct;
                          }}
                          className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                        />
                      )}
                      <span className="font-mono text-xs font-semibold text-slate-900 group-hover:text-primary transition-colors">
                        {sku.productCode || '—'}
                      </span>
                    </Link>
                  </td>
                  <td className="py-3 px-3 align-middle">
                    <Link
                      to={`/${lang}/products/${sku._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="block text-sm text-slate-800 hover:text-primary transition-colors font-medium whitespace-nowrap"
                    >
                      {sku.name}
                    </Link>
                  </td>
                  {specs.map((spec) => (
                    <td
                      key={spec.key}
                      className="py-3 px-3 align-middle text-xs text-slate-600 whitespace-nowrap"
                    >
                      {formatSpecValue(sku, spec) || '—'}
                    </td>
                  ))}
                  {!compact && (
                    <td className="py-3 px-3 align-middle text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {priceLabel || (
                        <span className="font-normal text-primary">
                          {t('product.contactUs')}
                        </span>
                      )}
                    </td>
                  )}
                  <td className="py-3 pl-3 align-middle whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      {sku.tdsUrl && (
                        <a
                          href={sku.tdsUrl}
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadTds(e, { productId: sku._id, tdsUrl: sku.tdsUrl });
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
                        to={`/${lang}/quote?product=${sku._id}`}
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
        {skus.map((sku, index) => {
          const priceLabel = compact ? null : formatPrice(sku, lang);
          const specEntries = specs
            .map((spec) => ({ ...spec, value: formatSpecValue(sku, spec) }))
            .filter((spec) => spec.value);
          return (
            <motion.div
              key={sku._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
              className="border border-gray-100 rounded-xl p-3.5 bg-white"
            >
              <div className="flex items-start gap-3">
                {!compact && (
                  <Link
                    to={`/${lang}/products/${sku._id}`}
                    className="w-14 h-14 rounded-lg object-cover bg-gray-100 flex-shrink-0 overflow-hidden"
                  >
                    <img
                      src={sku.imageUrl || placeholderProduct}
                      alt={sku.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = placeholderProduct;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                )}
                <div className="flex-1 min-w-0">
                  <span className="inline-block font-mono text-[11px] font-semibold text-primary bg-primary-50 px-1.5 py-0.5 rounded">
                    {sku.productCode || '—'}
                  </span>
                  <Link
                    to={`/${lang}/products/${sku._id}`}
                    className="block text-sm font-medium text-slate-900 hover:text-primary transition-colors mt-1"
                  >
                    {sku.name}
                  </Link>
                </div>
              </div>

              {specEntries.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {specEntries.map((spec) => (
                    <span
                      key={spec.key}
                      className="text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md"
                    >
                      {spec.label}: {spec.value}
                    </span>
                  ))}
                </div>
              )}

              <div className={`flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 ${compact ? 'justify-end' : 'justify-between'}`}>
                {!compact && (
                  <span className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {priceLabel || (
                      <span className="font-normal text-primary">{t('product.contactUs')}</span>
                    )}
                  </span>
                )}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {sku.tdsUrl && (
                    <a
                      href={sku.tdsUrl}
                      onClick={(e) => downloadTds(e, { productId: sku._id, tdsUrl: sku.tdsUrl })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-accent/10 text-accent"
                    >
                      <FiDownload size={11} />
                      TDS
                    </a>
                  )}
                  <Link
                    to={`/${lang}/quote?product=${sku._id}`}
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

export default SkuTable;
