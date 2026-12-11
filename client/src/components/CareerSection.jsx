import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiArrowRight, FiArrowUpRight, FiMapPin, FiBriefcase } from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import SectionHeader from './SectionHeader';
import { useSiteConfig } from '../context/SiteConfigContext';
import useHomeSection from '../hooks/useHomeSection';

/**
 * CareerSection - section "Career at Tung Viet" trên trang chủ.
 *
 * Bố cục 2 cột như thiết kế: ảnh đội ngũ bên trái, bên phải là heading,
 * danh sách 3 vị trí đang tuyển (tiêu đề + phòng ban/địa điểm + mũi tên)
 * và nút "Apply now" (nhãn cấu hình được từ Admin).
 *
 * Ảnh + heading + CTA lấy từ site-config (Admin > Nội dung trang chủ > Career).
 * Danh sách vị trí lấy động từ /public/career-jobs (ưu tiên tin nổi bật).
 */
const FALLBACK_JOBS_VI = 'Vị trí đang tuyển';
const FALLBACK_JOBS_EN = 'Open positions';

const applyHref = (ctaHref, lang) => {
  const href = ctaHref || '/career';
  if (!href.startsWith('/')) return href;
  // CTA có thể là /career → chèn tiền tố ngôn ngữ.
  return href.startsWith(`/${lang}/`) || href === `/${lang}`
    ? href
    : `/${lang}${href}`;
};

const CareerJobCard = ({ job, lang, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4, delay: 0.05 * index }}
  >
    <Link
      to={`/${lang}/career/${job.slug}`}
      className="group flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white px-5 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <div className="min-w-0">
        <p className="text-sm md:text-base font-semibold text-slate-900 group-hover:text-primary transition-colors truncate">
          {job.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
          {job.department && (
            <span className="inline-flex items-center gap-1">
              <FiBriefcase size={11} />
              {job.department}
            </span>
          )}
          {job.location && (
            <span className="inline-flex items-center gap-1">
              <FiMapPin size={11} />
              {job.location}
            </span>
          )}
        </div>
      </div>
      <span className="shrink-0 w-8 h-8 rounded-full bg-primary/5 text-primary flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-white">
        <FiArrowUpRight size={15} />
      </span>
    </Link>
  </motion.div>
);

const CareerSection = () => {
  const { t } = useTranslation();
  const { lang: urlLang } = useParams();
  const lang = SUPPORTED_LOCALES.includes(urlLang) ? urlLang : 'vi';
  const isEN = lang === 'en';
  const { career } = useSiteConfig();
  const section = useHomeSection('career');

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const limit = section.limit > 0 ? section.limit : 3;

  useEffect(() => {
    if (!section.enabled) return undefined;
    if (career && career.active === false) return undefined;

    let cancelled = false;
    setLoading(true);

    publicApi
      .getCareerJobs({ lang, limit })
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        setJobs(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setJobs([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang, limit, section.enabled, career?.active]);

  if (!section.enabled) return null;
  if (career && career.active === false) return null;
  if (!loading && jobs.length === 0 && !career?.heading) return null;

  const heading =
    career?.heading ||
    section.title ||
    (isEN ? 'Grow with us.' : 'Cùng phát triển với chúng tôi.');
  const subtitle =
    career?.subtitle ||
    section.subtitle ||
    (isEN
      ? 'Join a team shaping sustainable materials across global markets.'
      : 'Gia nhập đội ngũ đang kiến tạo vật liệu bền vững cho thị trường toàn cầu.');
  const ctaLabel =
    career?.ctaLabel || (isEN ? 'Apply now' : 'Ứng tuyển ngay');
  const ctaTo = applyHref(career?.ctaHref || '/career', lang);

  return (
    <section className="bg-[#F7F8F7] py-14 md:py-16 lg:py-20">
      <div className="container-page">
        <SectionHeader
          eyebrow={isEN ? 'Careers' : 'Tuyển dụng'}
          title={
            section.title || (isEN ? 'Career at Tung Viet' : 'Career at Tung Viet')
          }
          align="left"
          className="mb-10 md:mb-12"
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
          {/* Cột ảnh */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-200"
          >
            {career?.imageUrl ? (
              <img
                src={career.imageUrl}
                alt={heading}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-100 to-emerald-100" />
            )}
          </motion.div>

          {/* Cột nội dung + danh sách vị trí */}
          <div>
            <h3 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
              {heading}
            </h3>
            <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl">
              {subtitle}
            </p>

            <div className="mt-6 space-y-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-[68px] rounded-xl bg-white border border-gray-100 skeleton" />
                ))
              ) : jobs.length > 0 ? (
                jobs.slice(0, limit).map((job, i) => (
                  <CareerJobCard key={job._id || job.slug} job={job} lang={lang} index={i} />
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">
                  {isEN ? FALLBACK_JOBS_EN : FALLBACK_JOBS_VI}
                </p>
              )}
            </div>

            <div className="mt-7">
              <Link
                to={ctaTo}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
              >
                {ctaLabel}
                <FiArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CareerSection;
