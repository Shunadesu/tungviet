import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y } from 'swiper/modules';
import 'swiper/css';
import { FiPlus, FiMinus } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import { SUPPORTED_LOCALES } from '../i18n';
import { aboutCompany } from '../data/aboutCompany';
import { useSiteConfig } from '../context/SiteConfigContext';

const EASE_OUT = [0.22, 1, 0.36, 1];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
};

const pad2 = (n) => String(n).padStart(2, '0');

// ── Section 1: Hero ──────────────────────────────────────────────────────────
// Banner xanh brand: cột trái là nhãn + tiêu đề công ty, cột phải là khung ảnh
// toàn cảnh nhà máy có swiper (dots + bộ đếm "01 / 03").
function AboutHero({ hero }) {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = Array.isArray(hero.slides) ? hero.slides : [];
  const total = slides.length;
  const canLoop = total > 2;
  const safeIndex = Math.min(activeIndex, Math.max(total - 1, 0));

  return (
    <section aria-labelledby="about-hero-title" className="relative w-full overflow-hidden bg-primary-900">
      {/* Hoa văn nền mờ */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-400/10 blur-2xl md:h-96 md:w-96"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-primary-300/10 blur-2xl md:h-96 md:w-96"
        aria-hidden="true"
      />

      <div className="container-page relative py-10 md:py-14 lg:py-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Cột chữ */}
          <div className="lg:col-span-5">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-100 md:text-xs"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary-200" aria-hidden="true" />
              {hero.badge}
            </motion.span>

            <motion.h1
              id="about-hero-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT }}
              className="mt-4 text-balance text-2xl font-bold uppercase leading-[1.15] tracking-tight text-white sm:text-3xl md:mt-5 lg:text-4xl xl:text-[2.75rem]"
            >
              {hero.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT }}
              className="mt-4 max-w-lg text-sm leading-relaxed text-primary-100/90 md:text-base"
            >
              {hero.subtitle}
            </motion.p>
          </div>

          {/* Cột ảnh + swiper */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE_OUT }}
            className="lg:col-span-7"
          >
            <div className="relative h-[220px] overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/20 shadow-2xl sm:h-[300px] md:h-[360px] lg:h-[400px]">
              <Swiper
                modules={[A11y]}
                slidesPerView={1}
                loop={canLoop}
                speed={650}
                className="h-full"
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
              >
                {slides.map((slide, idx) => (
                  <SwiperSlide key={slide.id || idx} className="h-full">
                    {slide.image ? (
                      <img
                        src={slide.image}
                        alt={slide.alt || ''}
                        className="h-full w-full select-none object-cover"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable="false"
                      />
                    ) : (
                      <div className="h-full w-full bg-primary-800" aria-hidden="true" />
                    )}
                  </SwiperSlide>
                ))}
              </Swiper>

              {total > 0 && (
                <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-2 md:bottom-4 md:right-4 md:gap-3">
                  <div className="pointer-events-auto flex items-center gap-1.5">
                    {slides.map((slide, idx) => (
                      <button
                        key={`dot-${slide.id || idx}`}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        aria-current={idx === safeIndex}
                        onClick={() => {
                          const swiper = swiperRef.current;
                          if (!swiper) return;
                          if (canLoop) swiper.slideToLoop(idx);
                          else swiper.slideTo(idx);
                        }}
                        className={`h-2 w-2 rounded-full shadow ring-1 ring-black/10 transition-all duration-200 ${
                          idx === safeIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold tabular-nums text-white drop-shadow md:text-xs">
                    {pad2(safeIndex + 1)} / {pad2(total)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Section 2: Giới thiệu công ty ───────────────────────────────────────────
// Ảnh doanh nghiệp bên trái, nội dung giới thiệu bên phải, ảnh nhà máy bổ sung
// (nếu có) hiển thị thành dải rộng bên dưới.
function CompanyIntroSection({ company }) {
  return (
    <section aria-labelledby="about-company-title" className="w-full bg-white py-14 md:py-16">
      <div className="container-page">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
          {/* Ảnh doanh nghiệp */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="relative"
          >
            <div className="absolute -inset-3 rounded-[2rem] bg-primary-50" aria-hidden="true" />
            {company.image ? (
              <img
                src={company.image}
                alt={company.imageAlt || company.title}
                className="relative aspect-[4/3] w-full rounded-2xl object-cover shadow-card"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div
                className="relative aspect-[4/3] w-full rounded-2xl bg-primary-50"
                aria-hidden="true"
              />
            )}
          </motion.div>

          {/* Nội dung */}
          <div>
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="flex items-center gap-3"
            >
              <span className="h-1 w-10 rounded-full bg-primary" aria-hidden="true" />
              <span className="heading-eyebrow">{company.eyebrow || company.title}</span>
            </motion.div>

            <motion.h2
              id="about-company-title"
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.05, ease: EASE_OUT }}
              className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-900 md:text-3xl"
            >
              {company.title}
            </motion.h2>

            <div className="mt-5 space-y-4">
              {company.paragraphs.map((paragraph, idx) => (
                <motion.p
                  key={idx}
                  {...fadeUp}
                  transition={{ duration: 0.5, delay: 0.08 * idx, ease: EASE_OUT }}
                  className="text-sm leading-relaxed text-gray-600 md:text-[15px]"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
          </div>
        </div>

        {/* Ảnh nhà máy bổ sung */}
        {company.extraImage && (
          <motion.figure
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="mt-10 md:mt-14"
          >
            <img
              src={company.extraImage}
              alt={company.extraImageAlt || company.title}
              className="aspect-[16/9] w-full rounded-2xl object-cover shadow-card md:aspect-[21/9]"
              loading="lazy"
              decoding="async"
            />
          </motion.figure>
        )}
      </div>
    </section>
  );
}

// ── Section 3: Lĩnh vực hoạt động ───────────────────────────────────────────
// 3 vòng ảnh tròn cho các lĩnh vực; chọn một mục để mở panel mô tả bên dưới.
function FieldsSection({ fields }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const items = Array.isArray(fields?.items) ? fields.items : [];
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;

  const toggle = (idx) => setActiveIndex((prev) => (prev === idx ? -1 : idx));

  if (!items.length) return null;

  return (
    <section aria-labelledby="about-fields-title" className="w-full bg-white py-14 md:py-16">
      <div className="container-page">
        <motion.div {...fadeUp} transition={{ duration: 0.5, ease: EASE_OUT }}>
          <h2
            id="about-fields-title"
            className="text-3xl font-bold tracking-tight text-primary-900 md:text-4xl"
          >
            {fields.title}
          </h2>
          <span className="mt-4 block h-1 w-16 rounded-full bg-primary-300" aria-hidden="true" />
        </motion.div>

        <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-8 md:mt-14">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <motion.div
                key={`${item.title}-${idx}`}
                {...fadeUp}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE_OUT }}
                className="flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isActive}
                  aria-controls="about-fields-panel"
                  className="group mx-auto block w-full max-w-[150px] sm:max-w-[220px] md:max-w-[260px]"
                >
                  <span
                    className={`mx-auto block aspect-square w-full overflow-hidden rounded-full border-[3px] transition-colors sm:border-4 ${
                      isActive
                        ? 'border-primary'
                        : 'border-primary-100 group-hover:border-primary-300'
                    }`}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title || ''}
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-primary-50 px-2 text-[10px] text-primary-800/50 sm:text-xs">
                        {item.title}
                      </span>
                    )}
                  </span>
                </button>
                <h3 className="mt-4 text-xs font-bold text-primary-900 sm:text-lg md:text-xl">
                  {item.title}
                </h3>
                {item.subtitle && (
                  <p className="mt-1 text-[10px] text-gray-500 sm:text-xs md:text-sm">
                    {item.subtitle}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-label={isActive ? `Thu gọn ${item.title}` : `Mở rộng ${item.title}`}
                  className="mt-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105 sm:h-9 sm:w-9"
                >
                  {isActive ? <FiMinus size={16} /> : <FiPlus size={16} />}
                </button>
              </motion.div>
            );
          })}
        </div>

        <div id="about-fields-panel" aria-live="polite">
          {activeItem && (
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="mt-8 rounded-xl bg-primary-100/70 p-6 md:mt-10 md:p-8"
            >
              <div className="grid gap-2 md:grid-cols-[200px_1fr] md:gap-8">
                <h4 className="text-base font-bold text-primary-900 md:text-lg">
                  {activeItem.title}
                </h4>
                <p className="text-sm leading-relaxed text-primary-900/80 md:text-[15px]">
                  {activeItem.description}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

// ── Section 4: Lịch sử (section riêng, timeline theo chiều dọc) ─────────────
// Đường ray tiến trình lớn dần theo scroll (useScroll + scaleY), mỗi cột mốc
// trượt vào khi cuộn tới; trên desktop so le trái/phải cho thoáng hơn.
function HistorySection({ content, history }) {
  const railRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 0.85', 'end 0.5'],
  });
  const railScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      aria-labelledby="about-history-title"
      className="relative w-full overflow-hidden bg-primary-50 py-8 md:py-24"
    >
      <div
        className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-primary-200/40 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-page relative">
        {/* Tiêu đề section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
        >
          <motion.h2
            id="about-history-title"
            className="text-3xl font-bold tracking-tight text-primary-900 md:text-4xl lg:text-5xl"
          >
            {content.historyTitle}
          </motion.h2>
          <span className="mt-4 block h-1 w-16 rounded-full bg-primary-300" aria-hidden="true" />
        </motion.div>

        {/* Timeline */}
        <ol ref={railRef} className="relative mt-12 space-y-8 md:mt-16 md:space-y-14">
          {/* Ray nền */}
          <div
            className="absolute bottom-0 left-[15px] top-0 w-px bg-primary/20 md:left-1/2 md:-translate-x-1/2"
            aria-hidden="true"
          />
          {/* Ray tiến trình theo scroll */}
          <motion.div
            style={{ scaleY: railScale }}
            className="absolute bottom-0 left-[15px] top-0 w-[2px] origin-top rounded-full bg-primary md:left-1/2 md:-translate-x-1/2"
            aria-hidden="true"
          />

          {history.map((item, idx) => {
            const onRight = idx % 2 === 1;
            return (
              <li
                key={`${item.year}-${idx}`}
                className="relative pl-12 md:grid md:grid-cols-2 md:items-center md:gap-10 md:pl-0"
              >
                {/* Điểm mốc */}
                <span
                  className="absolute left-[8px] top-6 z-10 h-4 w-4 rounded-full border-2 border-primary bg-white ring-4 ring-primary-100 md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                  aria-hidden="true"
                />

                {/* Thẻ nội dung cột mốc */}
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                  className={`rounded-2xl border border-white bg-white p-5 shadow-card md:row-start-1 md:p-7 ${
                    onRight ? 'md:col-start-2' : 'md:col-start-1 md:text-right'
                  }`}
                >
                  <span className="text-2xl font-bold leading-none text-primary md:text-3xl">
                    {item.year}
                  </span>
                  {item.title && (
                    <h3 className="mt-2 text-base font-semibold text-slate-900 md:text-lg">
                      {item.title}
                    </h3>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.text}</p>
                </motion.div>

                {/* Ảnh tư liệu đối diện — thay `image` trong data để hiện ảnh thật */}
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT }}
                  className={`mt-4 md:row-start-1 md:mt-0 ${
                    onRight ? 'md:col-start-1' : 'md:col-start-2'
                  }`}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.imageAlt || item.title || ''}
                      className="h-32 w-full rounded-xl object-cover ring-1 ring-primary-100 md:h-40"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div
                      className="hidden h-40 w-full items-center justify-center rounded-xl bg-primary-100/70 text-xs font-medium tracking-wide text-primary-800/60 md:flex"
                      aria-hidden="true"
                    >
                      {content.historyImageLabel || 'Ảnh tư liệu'}
                    </div>
                  )}
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ── Section 6: Contact (full-width design image) ─────────────────────────────
// Section này hiển thị bằng ảnh thiết kế full-bleed (tràn viền):
//   - Desktop: /page/gioithieu/thongtinlienhe.png      (1774x887  — tỉ lệ 2:1)
//   - Mobile : /page/gioithieu/thongtinlienhe-mobile.png (1086x1448 — tỉ lệ 3:4)
function ContactSection({ content }) {
  return (
    <section className="relative w-full bg-white" aria-label={content.contactTitle}>
      <picture>
        <source media="(max-width: 767px)" srcSet="/page/gioithieu/thongtinlienhe-mobile.png" />
        <img
          src="/page/gioithieu/thongtinlienhe.png"
          alt={content.contactTitle}
          width={1774}
          height={887}
          className="block w-full h-auto"
          loading="lazy"
          decoding="async"
        />
      </picture>
    </section>
  );
}

// ── Main About Page ──────────────────────────────────────────────────────────
const About = () => {
  const { i18n } = useTranslation();
  const { aboutSlides, about, aboutHistory } = useSiteConfig();
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const content = aboutCompany[lang] || aboutCompany.vi;

  // Ảnh hero lấy từ SiteConfig.aboutSlides (admin quản lý); nếu admin chưa
  // cấu hình thì dùng ảnh mặc định trong data.
  const cmsSlides = (aboutSlides || [])
    .filter((slide) => slide?.imageUrl)
    .map((slide, idx) => ({
      id: slide._id || `cms-slide-${idx}`,
      image: slide.imageUrl,
      alt: slide.title || content.hero.title,
    }));
  const hero = {
    ...content.hero,
    slides: cmsSlides.length ? cmsSlides : content.hero.slides,
  };

  // Nội dung "Giới thiệu công ty": ưu tiên cấu hình admin, thiếu trường nào thì
  // rơi về nội dung mặc định của trường đó. Schema luôn trả về object rỗng nên
  // chỉ coi là "đã cấu hình" khi có ít nhất một giá trị thực.
  const cmsCompany = about?.company || null;
  const hasCmsCompany = Boolean(
    cmsCompany &&
      (
        (cmsCompany.eyebrow || '').trim() ||
        (cmsCompany.title || '').trim() ||
        (cmsCompany.paragraphs || []).length ||
        cmsCompany.imageUrl ||
        cmsCompany.image2Url
      )
  );
  const company = hasCmsCompany
    ? {
        eyebrow: cmsCompany.eyebrow || content.company.eyebrow,
        title: cmsCompany.title || content.company.title,
        paragraphs:
          cmsCompany.paragraphs?.length ? cmsCompany.paragraphs : content.company.paragraphs,
        image: cmsCompany.imageUrl || content.company.image,
        imageAlt: content.company.imageAlt,
        extraImage: cmsCompany.image2Url || '',
        extraImageAlt: content.company.extraImageAlt,
      }
    : content.company;

  // Section "Lĩnh vực hoạt động": ưu tiên admin, mỗi mục thiếu trường nào thì
  // rơi về nội dung mặc định cùng vị trí.
  const cmsFields = about?.fields || null;
  const hasCmsFields = Boolean(
    cmsFields &&
      (
        (cmsFields.title || '').trim() ||
        (cmsFields.items || []).some(
          (item) => item && (item.title || item.description || item.imageUrl)
        )
      )
  );
  const fields = hasCmsFields
    ? {
        title: cmsFields.title || content.fields.title,
        items: content.fields.items.map((fallback, idx) => {
          const cms = (cmsFields.items || [])[idx] || {};
          return {
            title: cms.title || fallback.title,
            subtitle: cms.subtitle || fallback.subtitle,
            description: cms.description || fallback.description,
            image: cms.imageUrl || fallback.image,
          };
        }),
      }
    : content.fields;

  // Ghép ảnh tư liệu admin upload (SiteConfig) vào từng mốc theo năm.
  const historyImages = new Map(
    (aboutHistory || [])
      .filter((item) => item?.year && item?.imageUrl)
      .map((item) => [String(item.year), item.imageUrl])
  );
  const history = content.history.map((item) => ({
    ...item,
    image: historyImages.get(item.year) || item.image,
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <SEO
        title={content.seoTitle}
        description={content.seoDescription}
        url={`/${lang}/about`}
      />

      <AboutHero hero={hero} />
      <CompanyIntroSection company={company} />
      <FieldsSection fields={fields} />
      <HistorySection content={content} history={history} />
      <ContactSection content={content} />
    </motion.div>
  );
};

export default About;
