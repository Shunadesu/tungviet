import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y } from 'swiper/modules';
import { FaQuoteLeft } from 'react-icons/fa';
import SectionHeader, { HOME_HEADER_PROPS } from './SectionHeader';
import CountryFlag, { resolveCountry } from './CountryFlag';
import { useSiteConfig } from '../context/SiteConfigContext';
import useHomeSection from '../hooks/useHomeSection';

import 'swiper/css';

/**
 * Testimonials - "Global Partners" (Minimalist Corporate B2B).
 *
 * Vài nguyên tắc giữ nguyên so với bản cũ:
 *  - Không dùng rating 5 sao (section này mang định vị đối tác doanh nghiệp B2B).
 *  - Không đè nút điều hướng lên hai bên card; người dùng trượt ngang bằng chuột/touch.
 *  - Cờ quốc gia vẽ bằng SVG (xem CountryFlag) nên hiển thị đồng nhất mọi OS.
 *  - Không có gradient phức tạp / hiệu ứng phát sáng / animation lặp.
 *  - Không hardcode nội dung mẫu: dữ liệu do Admin nhập trong
 *    "Đối tác toàn cầu" (Admin > Quản lý giao diện > Trang chủ > Đối tác toàn cầu).
 */

/**
 * Chuẩn hoá dữ liệu từ API về shape dùng chung.
 * API public đã localize sẵn theo locale nên `author`, `role`, `company`,
 * `quote`, `country` đều là chuỗi.
 */
const normalizeTestimonial = (item, index, isEN) => {
  const name = item.author || '';

  // `country` có thể là chuỗi (API public đã localize theo locale hiện tại)
  // hoặc object { vi, en } (khi đọc trực tiếp từ Admin). `resolveCountry`
  // chuẩn hoá về tên hiển thị đúng ngôn ngữ và luôn khớp với cờ SVG tương ứng.
  const { label: country } = resolveCountry(item.country, isEN);

  return {
    id: item._id || `testimonial-${index}`,
    name,
    role: item.role || '',
    company: item.company || '',
    country,
    quote: item.quote || '',
    avatarUrl: item.avatarUrl || '',
    initials:
      (name || '')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('') || 'TV',
  };
};

const TestimonialsSection = () => {
  const { t, i18n } = useTranslation();
  const isEN = i18n.language === 'en';
  const reduceMotion = useReducedMotion();
  const section = useHomeSection('testimonials');
  const { testimonials } = useSiteConfig();
  const swiperRef = useRef(null);
  const listRef = useRef(null);

  // Cờ "đã hiện" khi danh sách lọt vào khung nhìn — dùng cho hiệu ứng fade-in
  // của các card, thay cho whileInView (Swiper có overflow:hidden nên
  // IntersectionObserver gắn trên từng slide có thể không kích hoạt đúng).
  const listInView = useInView(listRef, { once: true, margin: '-80px' });

  const source = Array.isArray(testimonials) ? testimonials : [];

  // `limit` do Admin khai báo ở cấu hình section (0 = không giới hạn).
  const limited = section.limit > 0 ? source.slice(0, section.limit) : source;

  const items = limited
    .map((item, index) => normalizeTestimonial(item, index, isEN))
    .filter((item) => item.quote);

  if (!section.enabled) return null;
  if (items.length === 0) return null;

  return (
    <section
      className="tp-testimonials relative bg-[#F7F8F4] py-12 md:py-16 lg:py-24"
      aria-label={t('testimonials.title', 'Global Partners')}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <SectionHeader
          eyebrow={t('testimonials.eyebrow', 'Global Partners')}
          title={section.title || t('testimonials.title')}
          subtitle={section.subtitle || t('testimonials.subtitle')}
          {...HOME_HEADER_PROPS}
        />

        <div ref={listRef}>
          <Swiper
            modules={[A11y]}
            slidesPerView={1}
            spaceBetween={24}
            loop={items.length > 3}
            grabCursor
            watchOverflow
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            a11y={{
              enabled: true,
              prevSlideMessage: t('testimonials.prev', 'Previous testimonial'),
              nextSlideMessage: t('testimonials.next', 'Next testimonial'),
            }}
            breakpoints={{
              0: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            // Điều hướng bằng bàn phím: chỉ hoạt động khi carousel được focus,
            // tránh giành phím mũi tên của cả trang.
            tabIndex={0}
            role="group"
            aria-label={t('testimonials.carousel', 'Customer testimonials')}
            onKeyDown={(e) => {
              const swiper = swiperRef.current;
              if (!swiper) return;
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                swiper.slidePrev();
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                swiper.slideNext();
              }
            }}
          >
            {items.map((item, index) => (
              <SwiperSlide key={item.id}>
                <motion.article
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={listInView ? { opacity: 1, y: 0 } : undefined}
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.35, delay: reduceMotion ? 0 : index * 0.05 }}
                  className="flex h-full flex-col rounded-2xl border border-primary-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,59,44,0.04)] transition-colors duration-[250ms] hover:border-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 md:p-7 lg:p-8"
                >
                  {/* Hàng đầu: dấu ngoặc kép lớn (trái) + cờ & tên quốc gia (phải) */}
                  <div className="flex items-start justify-between gap-4">
                    <FaQuoteLeft
                      aria-hidden="true"
                      className="shrink-0 text-[28px] leading-none text-[#BFD8CD] lg:text-[32px]"
                    />
                    {item.country && (
                      <div className="flex min-w-0 items-center gap-2">
                        <CountryFlag country={item.country} className="h-4 w-6 shrink-0" />
                        <span className="truncate text-[11px] font-medium uppercase tracking-[0.12em] text-primary-700">
                          {item.country}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Nội dung đánh giá */}
                  <p className="mt-5 flex-1 text-base leading-[1.7] text-[#475569]">
                    {item.quote}
                  </p>

                  {/* Đường phân cách mảnh */}
                  <div className="my-5 border-t border-primary-100" />

                  {/* Thông tin khách hàng */}
                  <div className="flex items-center gap-3">
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        alt=""
                        loading="lazy"
                        className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-primary-100"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
                        {item.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-primary-900">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-[#475569]">
                        {[item.role, item.company].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                </motion.article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
