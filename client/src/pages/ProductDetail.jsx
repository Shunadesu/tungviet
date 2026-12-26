import { useState, useEffect } from 'react';
import { useTdsDownload } from '../hooks/useTdsDownload';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiChevronRight,
  FiDownload,
  FiCheck,
  FiArrowRight,
  FiFileText,
  FiHeart,
  FiBox,
} from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import ProductGallery from '../components/ProductGallery';
import SkuTable from '../components/SkuTable';
import RelatedProducts from '../components/RelatedProducts';
import PageHero from '../components/PageHero';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import { sanitizeHtml } from '../utils/sanitize';
import { htmlToText } from '../utils/html';
import { getLocalizedField } from '../utils/i18nField';
import { getApplicationItems } from '../utils/productApplications';
import { buildProductJsonLd } from '../utils/jsonLd';

const LEGACY_COLUMNS = [
  { key: 'softeningPoint', name: 'Điểm làm mềm', nameEn: 'Softening Point', order: 1 },
  { key: 'acidValue', name: 'Chỉ số axit', nameEn: 'Acid Value', order: 2 },
  { key: 'color', name: 'Màu sắc', nameEn: 'Color', order: 3 },
];

/** Số SKU tối đa tải về cho bảng "SKU khác trong dòng sản phẩm". */
const LINE_SKU_FETCH_LIMIT = 50;

const ProductDetail = () => {
  const { t, i18n } = useTranslation();
  const { download: downloadTds } = useTdsDownload();
  const { id } = useParams();
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';

  const [product, setProduct] = useState(null);
  const [marketLookup, setMarketLookup] = useState({});
  const [columns, setColumns] = useState([]);
  const [lineSkus, setLineSkus] = useState([]);
  const [totalLineSkus, setTotalLineSkus] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const { toggleWishlist, isInWishlist } = useWishlist();
  const toast = useToast();
  const { footer } = useSiteConfig();
  const siteConfigLite = { footer };

  useEffect(() => {
    fetchProduct();
    // Danh sách thị trường để đổi ObjectId trong `marketIds` thành tên hiển thị
    // (kể cả khi API sản phẩm chưa populate marketIds).
    publicApi
      .getMarketTrees({ lang })
      .then((res) => {
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        const map = {};
        list.forEach((m) => {
          if (m?._id) map[String(m._id)] = m;
        });
        setMarketLookup(map);
      })
      .catch(() => {});
    // Fire-and-forget: increment view counter once per product detail open
    publicApi.incrementView(id).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, lang]);

  const fetchProduct = async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const [productResult, columnsResult] = await Promise.allSettled([
        publicApi.getProduct(id, lang),
        publicApi.getProductColumns(lang),
      ]);

      if (productResult.status === 'rejected') {
        const error = productResult.reason;
        console.error('Error loading product:', error);
        if (error.response?.status === 404) setNotFound(true);
        return;
      }

      const data = productResult.value.data?.data;
      if (!data) {
        setNotFound(true);
      } else {
        setProduct(data);
        fetchLineSkus(data);
      }

      if (columnsResult.status === 'fulfilled') {
        setColumns(
          Array.isArray(columnsResult.value.data?.data)
            ? columnsResult.value.data.data
            : LEGACY_COLUMNS
        );
      } else {
        console.warn('Product columns could not be loaded; rendering product without dynamic specifications.');
        setColumns(LEGACY_COLUMNS);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Tải các SKU khác nằm trong cùng product line để hiển thị mục
   * "SKU khác trong dòng sản phẩm" (điều hướng 2 chiều).
   */
  const fetchLineSkus = async (data) => {
    const line = Array.isArray(data.productLines) ? data.productLines[0] : null;
    const lineId = line?._id;
    if (!lineId) {
      setLineSkus([]);
      setTotalLineSkus(0);
      return;
    }
    try {
      const res = await publicApi.getProducts({
        lang,
        productLine: lineId,
        page: 1,
        limit: LINE_SKU_FETCH_LIMIT,
      });
      const raw = res?.data?.data;
      const items = Array.isArray(raw) ? raw : raw?.items || [];
      const pg = res?.data?.pagination || res?.data?.data?.pagination;
      const others = items.filter((p) => String(p._id) !== String(data._id));
      setLineSkus(others);
      // `total` của API tính cả sản phẩm đang xem → trừ 1 cho khớp số dòng hiển thị.
      setTotalLineSkus(pg?.total ? Math.max(others.length, pg.total - 1) : others.length);
    } catch {
      setLineSkus([]);
      setTotalLineSkus(0);
    }
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    const result = toggleWishlist(product);
    if (result === true) toast.success(t('toast.addedToWishlist'));
    else if (result === false) toast.info(t('toast.removedFromWishlist'));
  };

  const wished = product ? isInWishlist(product._id) : false;

  if (loading) {
    return <Skeleton.ProductDetail />;
  }

  if (notFound || !product) {
    return (
      <ErrorState
        variant="notFound"
        title={t('product.notFound')}
        description={
          lang === 'en'
            ? 'This product may have been removed or the link is incorrect.'
            : 'Sản phẩm này có thể đã được gỡ hoặc liên kết không chính xác.'
        }
        action={
          <Link
            to={`/${lang}/products`}
            className="btn-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {t('quote.browseProducts')}
          </Link>
        }
      />
    );
  }

  const safeDescription = product.description ? sanitizeHtml(product.description) : '';
  // `applications` là mảng sub-document { title, titleEn, ... } — không thể
  // render trực tiếp, phải chuẩn hóa về danh sách chuỗi đã bản địa hoá.
  const applicationItems = getApplicationItems(product.applications, lang);
  // Ưu tiên bản tiếng Anh nếu có, fallback về tiếng Việt cho dữ liệu cũ.
  const propertyItems =
    lang === 'en' && Array.isArray(product.benefitsEn) && product.benefitsEn.length > 0
      ? product.benefitsEn
      : Array.isArray(product.benefits)
      ? product.benefits
      : [];
  // `marketIds` có thể là ObjectId hoặc object đã populate { _id, title, titleEn }.
  // Chuẩn hoá về object để hiển thị tên; tra cứu từ danh sách thị trường khi cần.
  const marketLabels = (Array.isArray(product.marketIds) ? product.marketIds : [])
    .map((m) => {
      if (!m) return null;
      if (typeof m === 'object') {
        const resolved = marketLookup[String(m._id)] || {};
        return {
          _id: m._id,
          title: m.title || resolved.title,
          titleEn: m.titleEn || resolved.titleEn,
          description: m.description || resolved.description,
          descriptionEn: m.descriptionEn || resolved.descriptionEn,
          imageUrl: m.imageUrl || resolved.imageUrl,
          applications: m.applications || resolved.applications,
        };
      }
      const resolved = marketLookup[String(m)];
      return resolved
        ? {
            _id: resolved._id,
            title: resolved.title,
            titleEn: resolved.titleEn,
            description: resolved.description,
            descriptionEn: resolved.descriptionEn,
            imageUrl: resolved.imageUrl,
            applications: resolved.applications,
          }
        : null;
    })
    .filter((m) => m && m._id);
  const dynamicAttributes = columns
    .filter((column) => column.isActive !== false)
    .map((column) => {
      const value =
        product.attributes?.[column.key] ?? product[column.key];
      return {
        column,
        value:
          value === null || value === undefined
            ? ''
            : String(value).trim(),
      };
    })
    .filter(({ value }) => value);

  const galleryImages = [
    product.imageUrl,
    ...(Array.isArray(product.gallery) ? product.gallery.map((g) => g?.url).filter(Boolean) : []),
    ...(product.images || []),
  ].filter(Boolean);
  // Deduplicate while preserving order
  const uniqueGalleryImages = Array.from(new Set(galleryImages));
  const priceLabel = product.priceVisible === false
    ? t('product.contactUs')
    : typeof product.price === 'number' && product.price > 0
      ? new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'vi-VN', {
          style: 'currency',
          currency: 'VND',
          maximumFractionDigits: 0,
        }).format(product.price)
      : null;

  const breadcrumb = [
    { label: t('product.breadcrumbHome'), to: `/${lang}` },
    { label: t('product.breadcrumbProducts'), to: `/${lang}/products` },
  ];
  // Product may belong to multiple industries; surface the first one in the
  // breadcrumb to keep the path short and predictable.
  const primaryIndustry = Array.isArray(product.industries) && product.industries.length > 0
    ? product.industries[0]
    : null;
  if (primaryIndustry && primaryIndustry._id) {
    breadcrumb.push({
      label: getLocalizedField(primaryIndustry, lang, 'name', 'nameEn'),
      to: `/${lang}/main-trees/${primaryIndustry._id}`,
    });
  }
  const primaryLine = Array.isArray(product.productLines) ? product.productLines[0] : null;
  if (primaryLine && primaryLine._id) {
    breadcrumb.push({
      label: getLocalizedField(primaryLine, lang, 'name', 'nameEn'),
      to: `/${lang}/categories/${primaryLine._id}`,
    });
  }
  breadcrumb.push({ label: product.name });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white"
    >
      <SEO
        title={product.name}
        description={htmlToText(
          getLocalizedField(product, lang, 'description', 'descriptionEn') || `${product.name} -  Tungviet`
        ).slice(0, 200)}
        keywords={`${product.name}, rosin, resin, industrial,  Tungviet`}
        url={`/${lang}/products/${product._id}`}
        type="product"
        image={product.imageUrl}
        breadcrumb={breadcrumb}
        jsonLd={buildProductJsonLd(product, {
          lang,
          url: `/${lang}/products/${product._id}`,
          siteConfig: siteConfigLite,
        })}
      />

      <PageHero
        breadcrumb={breadcrumb}
        title={product.name}
        subtitle={product.shortDescription || t('product.requestQuoteSubtitle')}
      />

      <section className="container-page py-12 md:py-8 pb-24 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Gallery - 2 cols (gọn, không chiếm quá nhiều chiều ngang) */}
          <div className="lg:col-span-2">
            <div className="max-w-md">
              <ProductGallery
                images={uniqueGalleryImages}
                name={product.name}
                tdsUrl={product.tdsUrl}
                productId={product._id}
              />
            </div>
          </div>

          {/* Info - 3 cols */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {/* Product code + price + target audience */}
            <div className="card p-5 bg-gradient-to-br from-slate-50 to-white border border-slate-100">
              <div className="flex flex-wrap items-start justify-between gap-3">
                {product.productCode ? (
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-0.5">
                      {t('product.productCode')}
                    </div>
                    <div className="font-mono text-base font-semibold text-slate-900">
                      {product.productCode}
                    </div>
                  </div>
                ) : null}
                {priceLabel && (
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-0.5">
                      {product.priceVisible === false ? t('product.contactUs') : t('product.price')}
                    </div>
                    <div className={`text-base font-semibold ${product.priceVisible === false ? 'text-primary' : 'text-slate-900'}`}>
                      {priceLabel}
                    </div>
                  </div>
                )}
              </div>
              {product.targetAudience && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-1">
                    {t('product.targetAudience')}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{product.targetAudience}</p>
                </div>
              )}
            </div>

            {/* Specifications card */}
            {dynamicAttributes.length > 0 && (
              <div className="card p-5">
                <h3 className="heading-eyebrow mb-4">
                  {t('product.specifications')}
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {dynamicAttributes.map(({ column, value }) => (
                    <div key={column._id || column.key} className="border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                      <dt className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-0.5">
                        {lang === 'en' ? (column.nameEn || column.name) : column.name}
                      </dt>
                      <dd className="text-sm font-semibold text-slate-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Properties */}
            {propertyItems.length > 0 && (
              <div className="card p-5">
                <h3 className="heading-eyebrow mb-4">{t('product.properties')}</h3>
                <ul className="space-y-2.5">
                  {propertyItems.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary-100 text-primary flex items-center justify-center mt-0.5">
                        <FiCheck size={12} />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Applications */}
            {applicationItems.length > 0 && (
              <div className="card p-5">
                <h3 className="heading-eyebrow mb-4">{t('product.applications')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {applicationItems.map((app, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                    >
                      {app.imageUrl && (
                        <img
                          src={app.imageUrl}
                          alt={app.title || ''}
                          loading="lazy"
                          className="w-12 h-12 shrink-0 rounded-lg object-cover bg-white border border-slate-100"
                        />
                      )}
                      <div className="min-w-0">
                        {app.title && (
                          <p className="text-sm font-semibold text-slate-900 leading-snug">
                            {app.title}
                          </p>
                        )}
                        {app.description && (
                          <p className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-3">
                            {app.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Markets */}
            {marketLabels.length > 0 && (
              <div className="card overflow-hidden">
                <h3 className="heading-eyebrow px-5 pt-5 pb-3">
                  {t('market.applicationMarket')}
                </h3>
                <div className="divide-y divide-gray-100">
                  {marketLabels.map((m) => {
                    const marketName = getLocalizedField(m, lang, 'title', 'titleEn');
                    const marketDesc = getLocalizedField(
                      m,
                      lang,
                      'description',
                      'descriptionEn'
                    );
                    const marketApps = (Array.isArray(m.applications) ? m.applications : [])
                      .filter((a) => a && a.isActive !== false)
                      .map((a) => getLocalizedField(a, lang, 'title', 'titleEn'))
                      .filter(Boolean);

                    return (
                      <div key={m._id} className="p-4 sm:p-5">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                            {m.imageUrl ? (
                              <img
                                src={m.imageUrl}
                                alt={marketName}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300">
                                <FiBox size={20} />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/${lang}/markets/${m._id}`}
                              className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 hover:text-primary transition-colors"
                            >
                              {marketName}
                              <FiArrowRight size={12} />
                            </Link>
                            {marketDesc && (
                              <div
                                className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-2 prose prose-sm max-w-none [&_p]:m-0"
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(marketDesc) }}
                              />
                            )}
                          </div>
                        </div>

                        {marketApps.length > 0 && (
                          <div className="mt-3">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                              {t('market.applications')}
                            </span>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {marketApps.map((label, i) => (
                                <span
                                  key={`${m._id}-${label}-${i}`}
                                  className="text-[11px] px-2 py-0.5 rounded-md bg-primary-50 text-primary font-medium"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="card p-5 bg-gradient-to-br from-primary-50/60 to-white">
              <div className="flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label={wished ? t('wishlist.remove') : t('wishlist.add')}
                  aria-pressed={wished}
                  className={`shrink-0 inline-flex items-center justify-center w-12 rounded-xl border transition-all active:scale-[0.97] ${
                    wished
                      ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                      : 'bg-white border-gray-200 text-slate-600 hover:border-rose-300 hover:text-rose-600'
                  }`}
                >
                  <FiHeart size={18} className={wished ? 'fill-current' : ''} />
                </button>
                <Link
                  to={`/${lang}/quote?product=${product._id}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 font-medium py-3 rounded-xl transition-all duration-200 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 bg-slate-900 text-white hover:bg-primary whitespace-nowrap"
                >
                  <FiFileText size={16} />
                  {t('product.requestQuote')}
                  <FiArrowRight size={14} />
                </Link>
              </div>
              {product.tdsUrl && (
                <a
                  href={product.tdsUrl}
                  onClick={(e) => downloadTds(e, { productId: product._id, tdsUrl: product.tdsUrl })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full inline-flex items-center justify-center gap-2 text-sm font-medium text-slate-700 hover:text-primary py-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
                >
                  <FiDownload size={14} aria-hidden="true" />
                  {t('product.downloadTds')} (PDF)
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {safeDescription && (
          <div className="mt-12 md:mt-16 max-w-4xl">
            <div className="flex items-center gap-3 mb-5">
              <span className="heading-eyebrow">{t('product.description')}</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>
            <div
              className="prose prose-slate max-w-none text-slate-700 leading-relaxed prose-headings:text-slate-900 prose-a:text-primary"
              dangerouslySetInnerHTML={{ __html: safeDescription }}
            />
          </div>
        )}
      </section>

      {/* SKU khác trong cùng dòng sản phẩm */}
      {lineSkus.length > 0 && primaryLine && (
        <section className="container-page pb-12 md:pb-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="heading-eyebrow">{t('product.otherSkusInLine')}</span>
            <div className="flex-1 h-px bg-gray-100" />
            <Link
              to={`/${lang}/categories/${primaryLine._id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline whitespace-nowrap"
            >
              {t('product.viewProductLine')}
              <FiArrowRight size={12} />
            </Link>
          </div>
          {/* Bảng SKU dùng chung với trang danh mục (SkuTable) — có đầy đủ
              thông số, giá và thao tác (TDS / yêu cầu báo giá). */}
          <SkuTable skus={lineSkus} lang={lang} columns={columns} />
          {totalLineSkus > lineSkus.length && (
            <p className="mt-5 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              {t('product.truncatedNotice', { shown: lineSkus.length, total: totalLineSkus })}
            </p>
          )}
        </section>
      )}

      <RelatedProducts currentProduct={product} />

      {/* Sticky mobile CTA */}
      <div
        role="region"
        aria-label={t('product.requestQuote')}
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-gray-200 px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs text-gray-500 truncate">{product.name}</div>
            <div className="text-sm font-semibold text-slate-900 truncate">
              {priceLabel || t('product.contactUs')}
            </div>
          </div>
          <Link
            to={`/${lang}/quote?product=${product._id}`}
            className="inline-flex items-center justify-center gap-2 font-medium py-3 px-5 rounded-xl transition-all duration-200 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 bg-slate-900 text-white hover:bg-primary whitespace-nowrap flex-shrink-0"
          >
            <FiFileText size={16} />
            {t('product.requestQuote')}
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetail;