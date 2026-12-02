import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import FeaturedProductsTable from './FeaturedProductsTable';
import useHomeSection from '../hooks/useHomeSection';

/**
 * FeaturedProductsCarousel - khối "Sản phẩm nổi bật" của trang chủ.
 *
 * Hiển thị dạng bảng (không carousel, không nút chuyển / phân trang).
 *
 * Nguồn dữ liệu: `/public/products?sort=featured` → server sắp xếp
 * `isFeatured` giảm dần rồi `displayOrder` tăng dần, nên sản phẩm nổi bật
 * do admin gắn cờ nằm trên cùng, đúng thứ tự admin đặt. Các sản phẩm còn
 * lại nằm phía dưới và cột ★ đánh dấu sản phẩm nào nổi bật.
 *
 * Tiêu đề/mô tả/số dòng hiển thị do Admin cấu hình qua home section
 * key = "featuredProducts".
 */
const FeaturedProductsCarousel = () => {
  const { t, i18n } = useTranslation();
  const section = useHomeSection('featuredProducts');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const limit = section.limit > 0 ? Math.min(section.limit, 100) : 20;

  useEffect(() => {
    if (!section.enabled) return undefined;

    let cancelled = false;
    setLoading(true);

    publicApi
      .getProducts({ lang, sort: 'featured', limit, fields: 'table' })
      .then((res) => {
        if (cancelled) return;
        const items = res?.data?.data;
        setProducts(Array.isArray(items) ? items : []);
      })
      .catch((err) => {
        console.warn('[FeaturedProductsCarousel] getProducts failed:', err);
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang, limit, section.enabled]);

  if (!section.enabled) return null;
  if (!loading && products.length === 0) return null;

  const title = section.title || t('home.featuredProducts');
  const subtitle = section.subtitle || t('home.featuredProductsSubtitle');
  const eyebrow = t('home.featuredEyebrow');

  return (
    <section className="bg-slate-50/60 py-14 md:py-16 lg:py-20">
      <div className="container-page">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 skeleton rounded-lg" />
                <div className="h-3 flex-1 skeleton rounded" />
                <div className="h-3 w-24 skeleton rounded" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45 }}
              className="mb-8"
            >
              {eyebrow && (
                <span className="heading-eyebrow mb-2 inline-block">{eyebrow}</span>
              )}
              <h2 className="heading-section">{title}</h2>
              {subtitle && <p className="mt-3 text-sm md:text-base text-slate-600 max-w-2xl">{subtitle}</p>}
            </motion.div>

            <FeaturedProductsTable products={products} lang={lang} />

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="mt-6 text-center"
            >
              <Link
                to={`/${lang}/products`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-700 transition-colors group"
              >
                {lang === 'en' ? 'View all products' : 'Xem tất cả sản phẩm'}
                <FiArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
};

export default FeaturedProductsCarousel;
