import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiBox,
  FiArrowRight,
  FiChevronDown,
  FiZap,
  FiSend,
  FiFilter,
  FiX,
} from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { getLocalizedField } from '../utils/i18nField';
import { SUPPORTED_LOCALES } from '../i18n';
import MarketHero from '../components/MarketHero';
import MarketOverviewSection from '../components/MarketOverviewSection';
import MarketApplicationAccordion from '../components/MarketApplicationAccordion';
import MarketTechnologyAccordion from '../components/MarketTechnologyAccordion';
import MarketCtaBanner from '../components/MarketCtaBanner';
import MarketSectionHeading from '../components/MarketSectionHeading';
import MarketSubDocModal from '../components/MarketSubDocModal';
import MarketProductRow from '../components/MarketProductRow';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';
import { htmlToText } from '../utils/html';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildMarketJsonLd } from '../utils/jsonLd';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';

const PAGE_SIZE = 20;

const SORT_OPTIONS = [
  { id: 'newest', labelKey: 'product.sort.newest' },
  { id: 'popularity', labelKey: 'product.sort.popular' },
  { id: 'name_asc', labelKey: 'product.sort.nameAsc' },
];

const MarketDetail = () => {
  const { t, i18n } = useTranslation();
  const { id, lang: urlLang } = useParams();
  const lang = SUPPORTED_LOCALES.includes(urlLang) ? urlLang : 'vi';
  const isEN = i18n.language === 'en';
  const { footer: siteFooter } = useSiteConfig();
  const siteConfigLite = { footer: siteFooter };
  const [market, setMarket] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsTotal, setProductsTotal] = useState(0);
  const [productsPage, setProductsPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [techFilter, setTechFilter] = useState('');
  const [appFilter, setAppFilter] = useState('');
  const [selectedSubDoc, setSelectedSubDoc] = useState(null);
  const [selectedKind, setSelectedKind] = useState('technology');

  /** Cuộn tới một section con của trang (dùng cho các CTA). */
  const scrollToSection = useCallback((elementId) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  /* ── Market detail ───────────────────────────────────────────────────── */
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setNotFound(false);
    document.title = `${t('common.loading')} | Tungviet`;

    publicApi
      .getMarketTree(id, lang)
      .then((r) => {
        if (!mounted) return;
        const data = r.data?.data;
        if (!data) {
          setNotFound(true);
          return;
        }
        setMarket(data);
        const name = getLocalizedField(data, lang, 'title', 'titleEn');
        document.title = `${name} | ${t('market.title')}`;
      })
      .catch((err) => {
        if (!mounted) return;
        if (err?.response?.status === 404) setNotFound(true);
        console.warn('[MarketDetail] getMarketTree failed:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
      document.title = t('seo.defaultTitle');
    };
  }, [id, lang, t]);

  /* ── Products (server-side filter + pagination) ─────────────────────── */
  useEffect(() => {
    let mounted = true;
    setLoadingProducts(true);

    const params = {
      lang,
      market: id,
      limit: PAGE_SIZE,
      page: productsPage,
      sort: sortBy,
    };
    if (techFilter) params.technology = techFilter;
    if (appFilter) params.application = appFilter;

    publicApi
      .getProducts(params)
      .then((r) => {
        if (!mounted) return;
        const payload = r.data?.data;
        const items = Array.isArray(payload) ? payload : payload?.items || [];
        // `apiResponse.paginated` đặt pagination ở cấp gốc response.
        const pg = r.data?.pagination || r.data?.data?.pagination;
        const total = pg?.total;
        setProducts((prev) => (productsPage === 1 ? items : [...prev, ...items]));
        setProductsTotal(Number.isFinite(total) ? total : items.length);
      })
      .catch((err) => {
        console.warn('[MarketDetail] getProducts failed:', err);
      })
      .finally(() => {
        if (mounted) setLoadingProducts(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, lang, sortBy, techFilter, appFilter, productsPage]);

  const technologies = useMemo(
    () => (Array.isArray(market?.technologies) ? market.technologies : []),
    [market]
  );
  const applications = useMemo(
    () => (Array.isArray(market?.applications) ? market.applications : []),
    [market]
  );

  const handleLoadMore = useCallback(() => {
    setProductsPage((p) => p + 1);
  }, []);

  /** Cuộn xuống khối sản phẩm và áp dụng bộ lọc tương ứng. */
  const showProductsFor = useCallback(
    (type, subDoc) => {
      if (type === 'technology') {
        setTechFilter(String(subDoc._id));
        setAppFilter('');
      } else {
        setAppFilter(String(subDoc._id));
        setTechFilter('');
      }
      setProductsPage(1);
      scrollToSection('market-products');
    },
    [scrollToSection]
  );

  const clearFilters = useCallback(() => {
    setTechFilter('');
    setAppFilter('');
    setProductsPage(1);
  }, []);

  const activeSort = SORT_OPTIONS.find((s) => s.id === sortBy) || SORT_OPTIONS[0];

  const activeTech = useMemo(
    () => technologies.find((tech) => String(tech._id) === techFilter) || null,
    [technologies, techFilter]
  );
  const activeApp = useMemo(
    () => applications.find((app) => String(app._id) === appFilter) || null,
    [applications, appFilter]
  );

  if (loading) {
    return <Skeleton.MarketDetail />;
  }

  if (notFound || !market) {
    return (
      <ErrorState
        variant="notFound"
        icon={FiBox}
        title={t('market.notFound')}
        description={
          isEN
            ? 'This market may have been removed or the link is incorrect.'
            : 'Thị trường này có thể đã được gỡ hoặc liên kết không chính xác.'
        }
        action={
          <Link
            to={`/${lang}/markets`}
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
          >
            ← {t('market.backToList')}
          </Link>
        }
      />
    );
  }

  const name = getLocalizedField(market, lang, 'title', 'titleEn');
  const description = getLocalizedField(market, lang, 'description', 'descriptionEn');
  const tagline = getLocalizedField(market, lang, 'tagline', 'taglineEn');
  const introduction = market.introductions
    ? getLocalizedField(market.introductions, lang, 'vi', 'en')
    : '';
  const domain = typeof window !== 'undefined' ? window.location.hostname : '';

  const breadcrumb = [
    { label: t('market.breadcrumbHome'), to: `/${lang}` },
    { label: t('market.breadcrumbMarkets'), to: `/${lang}/markets` },
    { label: name },
  ];

  const seoDescription = htmlToText(description || `${name} - Tungviet`).slice(0, 200);

  return (
    <div className="pb-20 md:pb-24">
      <SEO
        title={name}
        description={seoDescription}
        keywords={`${name}, rosin, resin, industrial, Tungviet`}
        url={`/${lang}/markets/${market._id}`}
        type="website"
        image={market.imageUrl}
        breadcrumb={breadcrumb}
        jsonLd={buildMarketJsonLd(market, {
          lang,
          url: `/${lang}/markets/${market._id}`,
          siteConfig: siteConfigLite,
        })}
      />

      <MarketHero
        title={name}
        tagline={tagline}
        summary={htmlToText(description).slice(0, 220)}
        breadcrumb={breadcrumb}
        imageUrl={market.imageUrl}
        domain={domain}
      />

      <MarketOverviewSection
        imageUrl={market.imageUrl}
        title={name}
        introduction={introduction}
        description={description}
      />

      {/* Quote callout — drives the lead-gen journey */}
      <section className="container-page pb-10 md:pb-14">
        <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-700 text-white rounded-2xl p-5 md:p-7 shadow-card">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none"
          />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3 md:gap-4">
              <span className="hidden md:inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm flex-shrink-0">
                <FiZap size={22} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg md:text-xl font-semibold mb-1">
                  {t('market.quoteCallout.title')}
                </h3>
                <p className="text-sm text-white/85 leading-relaxed max-w-xl">
                  {t('market.quoteCallout.subtitle', { market: name })}
                </p>
              </div>
            </div>
            <Link
              to={`/${lang}/quote?market=${market._id}`}
              className="inline-flex items-center gap-2 bg-white text-primary font-semibold px-5 py-2.5 rounded-lg hover:bg-white/90 transition-colors flex-shrink-0 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              <FiSend size={14} aria-hidden="true" />
              {t('market.quoteCallout.cta')}
            </Link>
          </div>
        </div>
      </section>

      <MarketApplicationAccordion
        applications={applications}
        lang={lang}
        onShowProducts={(item) => showProductsFor('application', item)}
        onOpenDetails={(item) => {
          setSelectedKind('application');
          setSelectedSubDoc(item);
        }}
      />

      <MarketTechnologyAccordion
        technologies={technologies}
        lang={lang}
        onShowProducts={(item) => showProductsFor('technology', item)}
        onOpenDetails={(item) => {
          setSelectedKind('technology');
          setSelectedSubDoc(item);
        }}
      />

      <MarketCtaBanner marketId={market._id} marketName={name} lang={lang} />

      {/* Products section */}
      <section
        id="market-products"
        aria-labelledby="market-products-title"
        className="container-page py-10 md:py-14 scroll-mt-24 border-t border-gray-100"
      >
        <div id="market-products-title">
          <MarketSectionHeading
            index={4}
            label={t('market.sections.products')}
            title={t('market.tabs.products')}
            subtitle={t('market.productCount', { count: productsTotal })}
          />
        </div>

        <div className="mt-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Technology filter */}
            {technologies.length > 0 && (
              <div className="relative">
                <select
                  value={techFilter}
                  onChange={(e) => {
                    setTechFilter(e.target.value);
                    setAppFilter('');
                    setProductsPage(1);
                  }}
                  aria-label={t('market.filters.technology')}
                  className="appearance-none pl-3 pr-8 py-2 text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-lg cursor-pointer transition-colors hover:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <option value="">{t('market.filters.technologyAll')}</option>
                  {technologies.map((tech) => (
                    <option key={tech._id} value={tech._id}>
                      {getLocalizedField(tech, lang, 'title', 'titleEn')}
                    </option>
                  ))}
                </select>
                <FiChevronDown
                  size={12}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            )}

            {/* Application filter */}
            {applications.length > 0 && (
              <div className="relative">
                <select
                  value={appFilter}
                  onChange={(e) => {
                    setAppFilter(e.target.value);
                    setTechFilter('');
                    setProductsPage(1);
                  }}
                  aria-label={t('market.filters.application')}
                  className="appearance-none pl-3 pr-8 py-2 text-xs font-medium text-slate-700 bg-white border border-gray-200 rounded-lg cursor-pointer transition-colors hover:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <option value="">{t('market.filters.applicationAll')}</option>
                  {applications.map((app) => (
                    <option key={app._id} value={app._id}>
                      {getLocalizedField(app, lang, 'title', 'titleEn')}
                    </option>
                  ))}
                </select>
                <FiChevronDown
                  size={12}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            )}

            {/* Sort */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:border-primary-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span className="text-slate-500">{t('product.sort.label')}:</span>
                <span>{t(activeSort.labelKey)}</span>
                <FiChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform ${sortOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div
                    role="listbox"
                    className="absolute right-0 mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden min-w-[180px]"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={sortBy === opt.id}
                        onClick={() => {
                          setSortBy(opt.id);
                          setSortOpen(false);
                          setProductsPage(1);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs hover:bg-primary-50 transition-colors focus:outline-none focus:bg-primary-50 ${
                          sortBy === opt.id
                            ? 'bg-primary-50 text-primary font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {t(opt.labelKey)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Active filter chip */}
        {(activeTech || activeApp) && (
          <div className="flex items-center gap-2 mt-3">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <FiFilter size={11} />
              {t('market.filters.active')}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-medium">
              {getLocalizedField(activeTech || activeApp, lang, 'title', 'titleEn')}
              <button
                type="button"
                onClick={clearFilters}
                aria-label={t('market.filters.clear')}
                className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary-100 transition-colors"
              >
                <FiX size={11} />
              </button>
            </span>
          </div>
        )}

        <div className="mt-5">
          {products.length === 0 && !loadingProducts ? (
            <EmptyState icon={FiBox} title={t('market.noProducts')} />
          ) : (
            <>
              <div className="flex flex-col gap-2">
                {products.map((product, idx) => (
                  <MarketProductRow key={product._id} product={product} index={idx} />
                ))}
              </div>

              {loadingProducts && products.length === 0 && (
                <div className="flex justify-center py-8">
                  <span className="inline-block w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {products.length < productsTotal && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingProducts}
                    aria-busy={loadingProducts}
                    className="inline-flex items-center gap-2 bg-white border border-primary-200 text-primary px-6 py-2.5 rounded-lg font-semibold hover:bg-primary hover:text-white transition-colors disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    {loadingProducts ? (
                      <>
                        <span className="inline-block w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        {t('common.loading')}
                      </>
                    ) : (
                      <>
                        {t('common.loadMore')}
                        <FiArrowRight size={14} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {products.length >= productsTotal && productsTotal > PAGE_SIZE && (
                <p className="mt-6 text-center text-xs text-slate-400">
                  {isEN
                    ? `You've viewed all ${products.length} products`
                    : `Bạn đã xem hết ${products.length} sản phẩm`}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {/* Sticky bottom CTA — persists across sections */}
      <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
        <div className="container-page pb-3 md:pb-4">
          <div
            role="region"
            aria-label={isEN ? 'Quick actions for this market' : 'Hành động nhanh cho thị trường này'}
            className="pointer-events-auto bg-white/90 backdrop-blur border border-primary-100 rounded-xl shadow-card px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap"
          >
            <div className="min-w-0">
              <p className="text-xs text-slate-500">
                {isEN ? 'Interested in this market?' : 'Quan tâm tới thị trường này?'}
              </p>
              <p className="text-sm font-semibold text-slate-900 truncate">{name}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                to={`/${lang}/products?market=${id}`}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {t('market.viewAllProducts')}
              </Link>
              <Link
                to={`/${lang}/quote?market=${market._id}`}
                className="inline-flex items-center gap-2 bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-lg hover:bg-primary-700 transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <FiSend size={12} aria-hidden="true" />
                {isEN ? 'Request quote' : 'Yêu cầu báo giá'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Modal chi tiết cho công nghệ / ứng dụng */}
      <MarketSubDocModal
        item={selectedSubDoc}
        variant={selectedKind}
        lang={lang}
        onClose={() => setSelectedSubDoc(null)}
        onShowProducts={(item) =>
          showProductsFor(selectedKind === 'technology' ? 'technology' : 'application', item)
        }
      />
    </div>
  );
};

export default MarketDetail;
