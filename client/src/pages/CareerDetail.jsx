import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  FiMapPin,
  FiBriefcase,
  FiClock,
  FiTrendingUp,
  FiDollarSign,
  FiCalendar,
  FiArrowLeft,
  FiArrowRight,
} from 'react-icons/fi';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';
import CareerApplyForm from '../components/CareerApplyForm';
import EmptyState from '../components/EmptyState';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import { sanitizeHtml } from '../utils/sanitize';
import {
  EMPLOYMENT_LABELS,
  WORK_MODE_LABELS,
  EXPERIENCE_LABELS,
  pickLabel,
  formatDeadline,
  formatSalary,
  isExpired,
} from '../utils/career';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://tungviet.fun';

const InfoChip = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
    <Icon size={12} className="text-primary" />
    {children}
  </span>
);

const RichBlock = ({ title, html }) => {
  if (!html) return null;
  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
      <div
        className="prose prose-sm prose-slate max-w-none text-slate-600 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
      />
    </div>
  );
};

const CareerDetail = () => {
  const { t } = useTranslation();
  const { lang: urlLang, slug } = useParams();
  const lang = SUPPORTED_LOCALES.includes(urlLang) ? urlLang : 'vi';

  const [job, setJob] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    publicApi
      .getCareerJob(slug, lang)
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        setJob(data?.job || null);
        setRelated(Array.isArray(data?.related) ? data.related : []);
        if (!data?.job) setNotFound(true);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, lang]);

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="max-w-3xl space-y-4">
          <div className="skeleton h-8 w-2/3" />
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-40 w-full" />
        </div>
      </div>
    );
  }

  if (notFound || !job) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title={lang === 'en' ? 'Position not found' : 'Không tìm thấy vị trí'}
          description={
            lang === 'en'
              ? 'This job may have been closed or removed.'
              : 'Vị trí này có thể đã đóng hoặc bị gỡ.'
          }
          action={
            <Link to={`/${lang}/career`} className="btn-primary text-sm">
              {t('career.backToList')}
            </Link>
          }
        />
      </div>
    );
  }

  const expired = isExpired(job.deadline);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description || '',
    datePosted: job.publishedAt || job.createdAt,
    validThrough: job.deadline || undefined,
    employmentType: job.employmentType,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Tung Viet',
      sameAs: SITE_URL,
    },
    jobLocation: job.location
      ? {
          '@type': 'Place',
          address: { '@type': 'PostalAddress', addressLocality: job.location },
        }
      : undefined,
    baseSalary:
      job.salary && (job.salary.min || job.salary.max)
        ? {
            '@type': 'MonetaryAmount',
            currency: job.salary.currency || 'VND',
            value: {
              '@type': 'QuantitativeValue',
              minValue: job.salary.min || undefined,
              maxValue: job.salary.max || undefined,
              unitText: 'MONTH',
            },
          }
        : undefined,
  };

  return (
    <>
      <SEO
        title={job.seoTitle || job.title}
        description={job.seoDescription || job.description}
        url={`/career/${job.slug}`}
        type="article"
        breadcrumb={[
          { name: lang === 'en' ? 'Home' : 'Trang chủ', url: `/${lang}` },
          { name: t('career.title'), url: `/${lang}/career` },
          { name: job.title, url: `/${lang}/career/${job.slug}` },
        ]}
        jsonLd={jsonLd}
      />

      <PageHero
        title={job.title}
        breadcrumb={[
          { label: lang === 'en' ? 'Home' : 'Trang chủ', to: `/${lang}` },
          { label: t('career.title'), to: `/${lang}/career` },
          { label: job.title },
        ]}
      />

      <section className="bg-white py-10 md:py-14">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
          {/* Nội dung chính */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Link
              to={`/${lang}/career`}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary mb-4"
            >
              <FiArrowLeft size={13} />
              {t('career.backToList')}
            </Link>

            <div className="flex flex-wrap gap-2">
              {job.department && <InfoChip icon={FiBriefcase}>{job.department}</InfoChip>}
              {job.location && <InfoChip icon={FiMapPin}>{job.location}</InfoChip>}
              <InfoChip icon={FiBriefcase}>
                {pickLabel(EMPLOYMENT_LABELS, job.employmentType, lang)}
              </InfoChip>
              <InfoChip icon={FiClock}>
                {pickLabel(WORK_MODE_LABELS, job.workMode, lang)}
              </InfoChip>
              {job.experienceLevel && (
                <InfoChip icon={FiTrendingUp}>
                  {pickLabel(EXPERIENCE_LABELS, job.experienceLevel, lang)}
                </InfoChip>
              )}
              <InfoChip icon={FiDollarSign}>
                {formatSalary(job.salary, lang)}
              </InfoChip>
              {job.deadline && (
                <InfoChip icon={FiCalendar}>
                  {expired
                    ? t('career.expired')
                    : `${t('career.deadline')}: ${formatDeadline(job.deadline, lang)}`}
                </InfoChip>
              )}
            </div>

            {job.imageUrl && (
              <div className="mt-6 overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={job.imageUrl}
                  alt={job.title}
                  loading="lazy"
                  className="w-full max-h-[380px] object-cover"
                />
              </div>
            )}

            <RichBlock title={t('career.jobDescription')} html={job.description} />
            <RichBlock title={t('career.requirements')} html={job.requirements} />
            <RichBlock title={t('career.benefits')} html={job.benefits} />
          </motion.div>

          {/* Cột ứng tuyển */}
          <div className="lg:sticky lg:top-24 self-start">
            {expired ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
                <p className="text-sm font-semibold text-amber-700">
                  {t('career.expiredNotice')}
                </p>
                <Link
                  to={`/${lang}/career`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                >
                  {t('career.allJobs')}
                  <FiArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <CareerApplyForm jobId={job._id} jobTitle={job.title} />
            )}
          </div>
        </div>

        {/* Vị trí liên quan */}
        {related.length > 0 && (
          <div className="container-page mt-12">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {t('career.relatedJobs')}
            </h3>
            <div className="grid gap-4 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item._id || item.slug}
                  to={`/${lang}/career/${item.slug}`}
                  className="group rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <p className="text-sm font-semibold text-slate-900 group-hover:text-primary line-clamp-2">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {[item.department, item.location].filter(Boolean).join(' • ')}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default CareerDetail;
