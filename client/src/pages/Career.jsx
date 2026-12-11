import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  FiSearch,
  FiMapPin,
  FiBriefcase,
  FiClock,
  FiArrowUpRight,
  FiX,
} from 'react-icons/fi';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import {
  EMPLOYMENT_LABELS,
  WORK_MODE_LABELS,
  pickLabel,
  formatDeadline,
  isExpired,
} from '../utils/career';

const PAGE_SIZE = 9;

const JobCard = ({ job, lang, index, t }) => {
  const expired = isExpired(job.deadline);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: 0.04 * (index % 3) }}
    >
      <Link
        to={`/${lang}/career/${job.slug}`}
        className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
              {job.department || t('career.department')}
            </p>
            <h3 className="mt-1 text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {job.title}
            </h3>
          </div>
          <span className="shrink-0 w-8 h-8 rounded-full bg-primary/5 text-primary flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-white">
            <FiArrowUpRight size={15} />
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
          {job.location && (
            <span className="inline-flex items-center gap-1">
              <FiMapPin size={12} /> {job.location}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <FiBriefcase size={12} />
            {pickLabel(EMPLOYMENT_LABELS, job.employmentType, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <FiClock size={12} />
            {pickLabel(WORK_MODE_LABELS, job.workMode, lang)}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-100 mt-4">
          <span className={`text-[11px] ${expired ? 'text-red-500' : 'text-slate-500'}`}>
            {expired
              ? t('career.expired')
              : `${t('career.deadline')}: ${formatDeadline(job.deadline, lang)}`}
          </span>
          <span className="text-xs font-semibold text-primary">
            {t('career.apply')}
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

const Career = () => {
  const { t } = useTranslation();
  const { lang: urlLang } = useParams();
  const lang = SUPPORTED_LOCALES.includes(urlLang) ? urlLang : 'vi';

  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ departments: [], locations: [] });

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [sort, setSort] = useState('default');

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Tải danh sách phòng ban/địa điểm cho bộ lọc.
  useEffect(() => {
    let cancelled = false;
    publicApi
      .getCareerJobFilters()
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data || {};
        setFilters({
          departments: Array.isArray(data.departments) ? data.departments : [],
          locations: Array.isArray(data.locations) ? data.locations : [],
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const queryParams = useMemo(() => {
    const params = { lang, page, limit: PAGE_SIZE };
    if (search.trim()) params.search = search.trim();
    if (department) params.department = department;
    if (location) params.location = location;
    if (employmentType) params.employmentType = employmentType;
    if (sort !== 'default') params.sort = sort;
    return params;
  }, [lang, page, search, department, location, employmentType, sort]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await publicApi.getCareerJobs(queryParams);
      const data = res.data?.data;
      setJobs(Array.isArray(data) ? data : []);
      setTotal(res.data?.pagination?.total ?? 0);
    } catch {
      setJobs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [queryParams]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, department, location, employmentType, sort]);

  const hasFilters = Boolean(search || department || location || employmentType);
  const clearFilters = () => {
    setSearch('');
    setDepartment('');
    setLocation('');
    setEmploymentType('');
    setSort('default');
  };

  return (
    <>
      <SEO
        title={t('career.title')}
        description={t('career.subtitle')}
        url="/career"
        breadcrumb={[
          { name: lang === 'en' ? 'Home' : 'Trang chủ', url: `/${lang}` },
          { name: t('career.title'), url: `/${lang}/career` },
        ]}
      />

      <PageHero
        title={t('career.title')}
        subtitle={t('career.subtitle')}
        breadcrumb={[
          { label: lang === 'en' ? 'Home' : 'Trang chủ', to: `/${lang}` },
          { label: t('career.title') },
        ]}
      />

      <section className="bg-white py-10 md:py-14">
        <div className="container-page">
          {/* Bộ lọc */}
          <div className="rounded-2xl border border-gray-100 bg-[#F7F8F7] p-4 mb-8">
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <FiSearch
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('career.searchPlaceholder')}
                  className="input-field pl-9 text-sm w-full"
                />
              </div>

              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-field text-sm w-full"
              >
                <option value="">{t('career.allDepartments')}</option>
                {filters.departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field text-sm w-full"
              >
                <option value="">{t('career.allLocations')}</option>
                {filters.locations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>

              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="input-field text-sm w-full"
              >
                <option value="">{t('career.allTypes')}</option>
                {Object.entries(EMPLOYMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {lang === 'en' ? label.en : label.vi}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="input-field text-xs w-44"
              >
                <option value="default">
                  {lang === 'en' ? 'Featured first' : 'Nổi bật trước'}
                </option>
                <option value="newest">
                  {lang === 'en' ? 'Newest' : 'Mới nhất'}
                </option>
                <option value="deadline">
                  {lang === 'en' ? 'Deadline soon' : 'Sắp hết hạn'}
                </option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs text-gray-500 hover:text-primary flex items-center gap-1"
                >
                  <FiX size={12} />
                  {lang === 'en' ? 'Clear filters' : 'Xoá bộ lọc'}
                </button>
              )}
            </div>
          </div>

          {/* Danh sách */}
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-44 rounded-2xl border border-gray-100 skeleton" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              title={t('career.noJobs')}
              description={t('career.noJobsHint')}
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job, idx) => (
                <JobCard key={job._id || job.slug} job={job} lang={lang} index={idx} t={t} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Career;
