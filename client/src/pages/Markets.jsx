import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import PageHero from '../components/PageHero';
import MarketTable from '../components/MarketTable';
import LoadMore from '../components/LoadMore';
import Skeleton from '../components/Skeleton';
import SEO from '../components/SEO';
import { htmlToText } from '../utils/html';
import { buildItemListJsonLd } from '../utils/jsonLd';
import { getLocalizedField } from '../utils/i18nField';

/**
 * Số thị trường hiển thị mỗi lần bấm "Xem thêm".
 */
const PAGE_SIZE = 9;

const Markets = () => {
  const { t, i18n } = useTranslation();
  const { lang: urlLang } = useParams();
  const lang = SUPPORTED_LOCALES.includes(urlLang) ? urlLang : 'vi';
  const isEN = i18n.language === 'en';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    publicApi
      .getMarketTrees({ lang })
      .then((res) => {
        if (cancelled) return;
        setItems(Array.isArray(res.data?.data) ? res.data.data : []);
      })
      .catch((err) => console.warn('[Markets] fetch failed:', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // Server đã sắp xếp sẵn ({ isFeatured: -1, order: 1, title: 1 }).
  const markets = useMemo(
    () =>
      items.slice().sort((a, b) => {
        const featuredDiff = (b.isFeatured === true ? 1 : 0) - (a.isFeatured === true ? 1 : 0);
        if (featuredDiff !== 0) return featuredDiff;
        const orderDiff = (a.order || 0) - (b.order || 0);
        if (orderDiff !== 0) return orderDiff;
        const nameA = getLocalizedField(a, lang, 'title', 'titleEn') || '';
        const nameB = getLocalizedField(b, lang, 'title', 'titleEn') || '';
        return nameA.localeCompare(nameB);
      }),
    [items, lang]
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [markets.length]);

  const visibleMarkets = markets.slice(0, visibleCount);
  const hasMore = visibleCount < markets.length;

  const loadMore = () => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
    setTimeout(() => {
      window.scrollBy({ top: 200, behavior: 'smooth' });
    }, 80);
  };

  const itemListJsonLd = useMemo(
    () => buildItemListJsonLd(markets, { lang }),
    [markets, lang]
  );

  const breadcrumb = useMemo(
    () => [
      { label: t('market.breadcrumbHome'), to: `/${lang}` },
      { label: t('market.breadcrumbMarkets') },
    ],
    [lang, t]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-white min-h-screen"
    >
      <SEO
        title={t('market.title')}
        description={t('market.subtitle') || htmlToText(t('market.title'))}
        keywords={
          isEN
            ? 'markets, applications, rosin, resin, Tungviet'
            : 'thị trường, ứng dụng, rosin, nhựa, Tungviet'
        }
        url={`/${lang}/markets`}
        type="website"
        breadcrumb={breadcrumb}
        jsonLd={itemListJsonLd}
      />

      <PageHero
        title={t('market.title')}
        subtitle={t('market.subtitle')}
        breadcrumb={breadcrumb}
      />

      <section className="container-page py-6 md:py-8">
        {loading ? (
          <Skeleton.Markets />
        ) : markets.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            {t('market.noResults')}
          </p>
        ) : (
          <>
            <h2 className="text-lg md:text-xl font-bold text-slate-900 mb-4">
              {t('market.allMarkets')}
              <span className="ml-2 text-sm font-medium text-slate-500">
                ({markets.length})
              </span>
            </h2>
            <MarketTable markets={visibleMarkets} lang={lang} />
            <LoadMore
              hasMore={hasMore}
              loading={false}
              onLoad={loadMore}
              total={markets.length}
              shown={visibleMarkets.length}
              label={t('market.loadMore')}
            />
          </>
        )}
      </section>
    </motion.div>
  );
};

export default Markets;
