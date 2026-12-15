import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y } from 'swiper/modules';
import 'swiper/css';
import { FiArrowUpRight } from 'react-icons/fi';
import useHeroSlides from './hooks/useHeroSlides';
import useHomeSection from '../../hooks/useHomeSection';
import { sanitizeHtml } from '../../utils/sanitize';
import { HERO_TITLE_CROSSFADE } from './utils/heroTokens';

const absoluteUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
};

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * HeroSection - khối hero đầu trang chủ (section riêng, KHÔNG đè lên header).
 *
 * Cấu trúc theo thiết kế:
 *  - Nền xanh brand, khung ảnh inset có Swiper trượt giữa các ảnh.
 *  - Dots + bộ đếm "01 / 03" ở góc phải dưới khung ảnh.
 *  - Bên dưới khung ảnh: tiêu đề của ảnh đang hiển thị (crossfade khi trượt)
 *    và nút "Explore our business".
 *
 * Quy tắc dữ liệu giữ nguyên như trước:
 *  - Admin tắt section "hero": không render gì.
 *  - Chưa có slide nào: không render banner giả.
 */
const HeroSection = () => {
  const { t } = useTranslation();
  const { slides, lang } = useHeroSlides();
  const section = useHomeSection('hero');
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!section.enabled) return null;
  if (!slides || slides.length === 0) return null;

  const total = slides.length;
  const canLoop = total > 2;
  const safeIndex = Math.min(activeIndex, total - 1);
  const activeSlide = slides[safeIndex] || slides[0];

  const activeTitle = typeof activeSlide?.title === 'string' ? activeSlide.title : '';
  const cta = activeSlide?.ctaPrimary;
  const ctaLabel =
    cta?.label?.[lang] ||
    cta?.label?.vi ||
    cta?.label?.en ||
    t('home.exploreBusiness');
  const ctaHref = (cta?.href && String(cta.href).trim()) || `/${lang}/about`;
  const isInternal = ctaHref.startsWith('/');

  const ctaClassName =
    'inline-flex items-center gap-2 rounded-md bg-accent-100 px-5 py-2.5 text-sm md:text-base font-semibold text-primary-950 shadow-sm transition-colors hover:bg-accent-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70';
  const ctaContent = (
    <>
      {ctaLabel}
      <FiArrowUpRight size={16} aria-hidden="true" />
    </>
  );

  return (
    <section aria-label="Hero" className="w-full bg-primary-900 py-3 sm:py-4 md:py-6 pb-10 md:pb-14">
      {/* Khung ảnh + điều hướng: gần full chiều rộng, chỉ chừa lề nhỏ */}
      <div className="w-full px-2 sm:px-3 md:px-4">
        <div className="relative h-[230px] sm:h-[300px] md:h-[420px] lg:h-[520px] xl:h-[580px] overflow-hidden rounded-md bg-slate-200">
          <Swiper
            modules={[A11y]}
            slidesPerView={1}
            loop={canLoop}
            speed={600}
            className="h-full"
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          >
            {slides.map((slide, idx) => (
              <SwiperSlide key={slide._id} className="h-full">
                {slide.imageUrl ? (
                  <img
                    src={absoluteUrl(slide.imageUrl)}
                    alt={typeof slide.title === 'string' ? slide.title : ''}
                    className="h-full w-full select-none object-contain"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    draggable="false"
                  />
                ) : (
                  <div className="h-full w-full bg-slate-200" aria-hidden="true" />
                )}
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Dots + bộ đếm */}
          <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-2 md:bottom-4 md:right-5 md:gap-3">
            <div className="pointer-events-auto flex items-center gap-1.5">
              {slides.map((slide, idx) => (
                <button
                  key={`dot-${slide._id}`}
                  type="button"
                  aria-label={`${t('a11y.goToSlide', 'Go to slide')} ${idx + 1}`}
                  aria-current={idx === safeIndex}
                  onClick={() => {
                    const swiper = swiperRef.current;
                    if (!swiper) return;
                    if (canLoop) swiper.slideToLoop(idx);
                    else swiper.slideTo(idx);
                  }}
                  className={`h-2 w-2 rounded-full shadow ring-1 ring-black/10 transition-all duration-200 ${
                    idx === safeIndex
                      ? 'bg-white'
                      : 'bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold tabular-nums text-white drop-shadow md:text-xs">
              {pad2(safeIndex + 1)} / {pad2(total)}
            </span>
          </div>
        </div>
      </div>

      <div className="container-page">
        {/* Tiêu đề + CTA (crossfade theo ảnh) */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSlide?._id || safeIndex}
            {...HERO_TITLE_CROSSFADE}
            className="mt-6 flex flex-col items-center text-center md:mt-8"
          >
            {activeTitle && (
              <h1
                className="max-w-5xl text-balance text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl [&_p]:inline"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(activeTitle) }}
              />
            )}

            <div className="mt-4 md:mt-5">
              {isInternal ? (
                <Link to={ctaHref} className={ctaClassName}>
                  {ctaContent}
                </Link>
              ) : (
                <a
                  href={ctaHref}
                  className={ctaClassName}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ctaContent}
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default HeroSection;
