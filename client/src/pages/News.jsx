import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { FiArrowRight, FiCalendar, FiSearch, FiX, FiFileText } from 'react-icons/fi';
import SEO from '../components/SEO';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Skeleton from '../components/Skeleton';
import LazyImage from '../components/LazyImage';
import publicApi from '../api/publicApi';
import useDebounce from '../hooks/useDebounce';
import { cn } from '../utils/cn';

/**
 * Trang Tin tức & Blog — Corporate Newsroom + Editorial Bento Grid.
 *
 * Nguyên tắc:
 *  - Giữ nguyên API / DB / routing: chỉ dùng `GET /public/posts` và
 *    `GET /public/post-categories` đã có sẵn.
 *  - API public không hỗ trợ tham số tìm kiếm, nên trang tải 1 lần
 *    (limit 100) rồi lọc theo danh mục + từ khoá + phân trang ngay trong
 *    browser. Cách này cho kết quả tìm kiếm luôn đầy đủ thay vì chỉ
 *    trong trang hiện tại (xem ProductList.jsx đang làm tương tự).
 *  - Bento "Featured" chỉ hiện ở view mặc định (không lọc, không tìm) và
 *    khi có đủ 3 bài viết. Ba bài đó không lặp lại trong danh sách Latest.
 *  - Ảnh luôn có placeholder trung tính khi thiếu/lỗi — không bao giờ hiện
 *    icon ảnh vỡ.
 */

const PAGE_SIZE = 9;
const FEATURED_COUNT = 3;
const FETCH_LIMIT = 100;

/** Bỏ dấu + hạ chữ thường để tìm kiếm tiếng Việt hoạt động như tiếng Anh. */
const normalizeText = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

const stripHtml = (value) => String(value || '').replace(/<[^>]*>/g, ' ');

/** Placeholder trung tính cho thumbnail thiếu/lỗi — dùng data URI nội tuyến. */
const PLACEHOLDER_THUMB =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#F7F8F5"/>
      <g fill="none" stroke="#C3D3C8" stroke-width="3" stroke-linejoin="round">
        <path d="M120 130h400v240H120z"/>
        <path d="M120 300l100-110 80 80 70-60 150 130"/>
      </g>
      <circle cx="220" cy="185" r="20" fill="#DCE8E0"/>
    </svg>`
  );

const formatDate = (value, isVi) =>
  value
    ? new Date(value).toLocaleDateString(isVi ? 'vi-VN' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

const getCategorySlug = (cat) => {
  if (!cat) return '';
  if (typeof cat === 'string') return cat;
  return cat.slug || '';
};

const getCategoryLabel = (cat, isVi) => {
  if (!cat) return '';
  if (typeof cat === 'string') return cat;
  if (isVi) return cat.name || cat.nameEn || cat.slug;
  return cat.nameEn || cat.name || cat.slug;
};

/**
 * Ảnh bài viết có placeholder trung tính khi thiếu/lỗi.
 * `wrapperClass` định hình khung (tỷ lệ), `imgClass` tuỳ chỉnh ảnh.
 */
const PostThumbnail = ({ post, eager = false, wrapperClass = '', imgClass = '' }) => (
  <div className={cn('relative overflow-hidden bg-[#F7F8F5]', wrapperClass)}>
    <LazyImage
      src={post.thumbnail || PLACEHOLDER_THUMB}
      alt={post.title}
      fallback={PLACEHOLDER_THUMB}
      eager={eager}
      className={cn('h-full w-full object-cover', imgClass)}
    />
  </div>
);

const CategoryPill = ({ post, isVi }) => {
  const label = getCategoryLabel(post.category, isVi);
  if (!label) return null;
  return (
    <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary-700">
      {label}
    </span>
  );
};

const ReadMoreLink = ({ label }) => (
  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 transition-colors group-hover:text-primary-900">
    {label}
    <FiArrowRight
      size={14}
      className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
    />
  </span>
);

/**
 * Class chung cho mọi card bài viết.
 * KHÔNG đặt `flex-col`/`flex-row` ở đây vì Tailwind sinh `.flex-col` sau
 * `.flex-row` — class thứ hai sẽ bị ghi đè bất kể thứ tự trong className.
 * Mỗi nơi dùng sẽ truyền hướng flex rõ ràng.
 */
const cardBase =
  'group flex overflow-hidden rounded-2xl border border-primary-100 bg-white transition-all duration-300 hover:border-primary-700 hover:shadow-[0_8px_28px_-12px_rgba(18,99,60,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2';

const News = () => {
  const { t, i18n } = useTranslation();
  const isVi = i18n.language === 'vi';
  const { lang } = useParams();
  const routeLang = lang || 'vi';
  const reduceMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Đồng bộ bộ lọc với URL: `?category=` (dùng sẵn bởi NewsDetail breadcrumb),
  // `?q=` (tìm kiếm) và `?page=` (phân trang).
  const urlCategory = searchParams.get('category') || '';
  const urlQuery = searchParams.get('q') || '';
  const urlPage = Number.parseInt(searchParams.get('page') || '1', 10) || 1;

  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedQuery = useDebounce(searchInput, 400);

  // Người dùng điều hướng bằng tay (back/forward) → đồng bộ lại input.
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const activeCategory = urlCategory;
  const searchTerm = debouncedQuery.trim();

  // Đẩy từ khoá đã debounce vào URL (giữ nguyên category hiện tại, reset page).
  useEffect(() => {
    const term = debouncedQuery.trim();
    if (term === urlQuery) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (term) next.set('q', term);
        else next.delete('q');
        next.delete('page');
        return next;
      },
      { replace: true }
    );
  }, [debouncedQuery, urlQuery, setSearchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      publicApi.getPosts({ page: 1, limit: FETCH_LIMIT }),
      publicApi.getPostCategories().catch(() => null),
    ])
      .then(([postsRes, catRes]) => {
        if (cancelled) return;
        const data = postsRes?.data?.data || {};
        setPosts(Array.isArray(data.items) ? data.items : []);
        const cats = catRes?.data?.data;
        setCategories(Array.isArray(cats) ? cats : []);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError(err);
        setPosts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ------------------------------------------------------------------
   * Lọc client-side: danh mục + từ khoá
   * ---------------------------------------------------------------- */
  const filteredPosts = useMemo(() => {
    const q = normalizeText(searchTerm);

    return posts.filter((post) => {
      if (activeCategory && getCategorySlug(post.category) !== activeCategory) return false;
      if (!q) return true;

      const haystack = normalizeText(
        [post.title, stripHtml(post.excerpt), post.category?.name, post.category?.nameEn].join(' ')
      );
      return haystack.includes(q);
    });
  }, [posts, activeCategory, searchTerm]);

  const hasFilter = Boolean(activeCategory || searchTerm);
  const showFeatured = !hasFilter && filteredPosts.length >= FEATURED_COUNT;

  const featuredPosts = useMemo(
    () => (showFeatured ? filteredPosts.slice(0, FEATURED_COUNT) : []),
    [showFeatured, filteredPosts]
  );

  // Ba bài đã dùng cho Bento không được lặp lại trong danh sách Latest.
  const latestPosts = useMemo(() => {
    if (!showFeatured) return filteredPosts;
    const used = new Set(featuredPosts.map((p) => p._id || p.slug));
    return filteredPosts.filter((p) => !used.has(p._id || p.slug));
  }, [filteredPosts, featuredPosts, showFeatured]);

  const totalPages = Math.max(1, Math.ceil(latestPosts.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, urlPage), totalPages);

  const visiblePosts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return latestPosts.slice(start, start + PAGE_SIZE);
  }, [latestPosts, currentPage]);

  /* ------------------------------------------------------------------
   * Điều hướng URL
   * ---------------------------------------------------------------- */
  const setParam = useCallback(
    (key, value) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page') next.delete('page');
        return next;
      });
    },
    [setSearchParams]
  );

  const handleCategoryClick = useCallback(
    (slug) => setParam('category', slug || ''),
    [setParam]
  );

  const clearSearch = useCallback(() => {
    setSearchInput('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('q');
      next.delete('page');
      return next;
    });
  }, [setSearchParams]);

  /** Xoá toàn bộ bộ lọc (danh mục + từ khoá) — dùng cho empty state. */
  const resetFilters = useCallback(() => {
    setSearchInput('');
    setSearchParams({});
  }, [setSearchParams]);

  const handlePageChange = useCallback(
    (p) => {
      setParam('page', p > 1 ? String(p) : '');
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    },
    [setParam, reduceMotion]
  );

  const postUrl = useCallback((post) => `/${routeLang}/news/${post.slug}`, [routeLang]);

  /* ------------------------------------------------------------------
   * Render
   * ---------------------------------------------------------------- */
  const renderCategoryFilters = () => (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div
        className="flex w-max min-w-full gap-2 md:w-auto md:flex-wrap"
        role="group"
        aria-label={t('news.categoryLabel')}
      >
        <button
          type="button"
          onClick={() => handleCategoryClick('')}
          aria-pressed={!activeCategory}
          className={cn(
            'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2',
            !activeCategory
              ? 'border-primary-700 bg-primary-700 text-white'
              : 'border-primary-100 bg-white text-slate-600 hover:border-primary-700 hover:text-primary-700'
          )}
        >
          {t('news.allCategories')}
        </button>
        {categories.map((cat) => {
          const slug = getCategorySlug(cat);
          const isActive = activeCategory === slug;
          return (
            <button
              key={cat._id || slug}
              type="button"
              onClick={() => handleCategoryClick(slug)}
              aria-pressed={isActive}
              className={cn(
                'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2',
                isActive
                  ? 'border-primary-700 bg-primary-700 text-white'
                  : 'border-primary-100 bg-white text-slate-600 hover:border-primary-700 hover:text-primary-700'
              )}
            >
              {getCategoryLabel(cat, isVi)}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderSearchBox = () => (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="relative w-full md:w-72 lg:w-80"
    >
      <label htmlFor="news-search" className="sr-only">
        {t('news.searchLabel')}
      </label>
      <FiSearch
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        id="news-search"
        type="search"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder={t('news.searchPlaceholder')}
        className="w-full rounded-full border border-primary-100 bg-white py-2.5 pl-11 pr-10 text-sm text-slate-700 placeholder:text-slate-400 transition-colors duration-200 focus:border-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-700/20"
      />
      {searchInput && (
        <button
          type="button"
          onClick={clearSearch}
          aria-label={t('news.clearSearch')}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition-colors hover:bg-[#F7F8F5] hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
        >
          <FiX size={15} />
        </button>
      )}
    </form>
  );

  const renderFeatured = () => (
    <section className="mb-14" aria-label={t('news.featuredTitle')}>
      <div className="mb-6 flex items-center gap-3">
        <h2 className="heading-section text-primary-900">{t('news.featuredTitle')}</h2>
        <span className="h-px flex-1 bg-primary-100" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[55fr_45fr]">
        {/* Featured lớn */}
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col"
        >
          <Link to={postUrl(featuredPosts[0])} className={cn(cardBase, 'flex-1 flex-col')}>
            <PostThumbnail
              post={featuredPosts[0]}
              eager
              wrapperClass="aspect-[16/9] w-full shrink-0"
              imgClass="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
            />
            <div className="flex flex-1 flex-col p-5 md:p-7">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <CategoryPill post={featuredPosts[0]} isVi={isVi} />
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <FiCalendar size={12} aria-hidden="true" />
                  {formatDate(featuredPosts[0].publishedAt || featuredPosts[0].createdAt, isVi)}
                </span>
              </div>
              <h3 className="text-xl font-bold leading-snug text-primary-900 line-clamp-2 transition-colors group-hover:text-primary-700 md:text-2xl">
                {featuredPosts[0].title}
              </h3>
              {featuredPosts[0].excerpt && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-2">
                  {stripHtml(featuredPosts[0].excerpt)}
                </p>
              )}
              <div className="mt-auto pt-5">
                <ReadMoreLink label={t('news.readMore')} />
              </div>
            </div>
          </Link>
        </motion.article>

        {/* 2 card nhỏ xếp dọc — chiều cao bằng cột trái */}
        <div className="grid grid-rows-2 gap-6">
          {featuredPosts.slice(1).map((post, idx) => (
            <motion.article
              key={post._id || post.slug}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.08 * (idx + 1) }}
            >
              <Link to={postUrl(post)} className={cn(cardBase, 'h-full flex-row')}>
                <PostThumbnail
                  post={post}
                  wrapperClass="aspect-square w-[38%] max-w-[150px] shrink-0"
                  imgClass="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                />
                <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <CategoryPill post={post} isVi={isVi} />
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                      <FiCalendar size={11} aria-hidden="true" />
                      {formatDate(post.publishedAt || post.createdAt, isVi)}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold leading-snug text-primary-900 line-clamp-2 transition-colors group-hover:text-primary-700 md:text-base">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {stripHtml(post.excerpt)}
                    </p>
                  )}
                  <div className="mt-auto pt-3">
                    <ReadMoreLink label={t('news.readMore')} />
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );

  const renderLatest = () => {
    // Khi Bento đã dùng hết bài viết (đúng 3 bài), không hiện section Latest rỗng.
    if (latestPosts.length === 0) return null;

    return (
      <section aria-label={t('news.latestTitle')}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="heading-eyebrow text-primary-700">{t('news.latestEyebrow')}</span>
            <h2 className="heading-section mt-1 text-primary-900">{t('news.latestTitle')}</h2>
          </div>
          <p className="text-xs text-slate-500">
            {t('news.latestCount', { n: latestPosts.length })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post, idx) => (
            <motion.article
              key={post._id || post.slug}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: reduceMotion ? 0 : (idx % 3) * 0.06 }}
            >
              <Link to={postUrl(post)} className={cn(cardBase, 'h-full flex-col')}>
                <PostThumbnail
                  post={post}
                  wrapperClass="aspect-[16/10] w-full shrink-0"
                  imgClass="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2.5 flex flex-wrap items-center gap-3">
                    <CategoryPill post={post} isVi={isVi} />
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <FiCalendar size={12} aria-hidden="true" />
                      {formatDate(post.publishedAt || post.createdAt, isVi)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold leading-snug text-primary-900 line-clamp-2 transition-colors group-hover:text-primary-700">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                      {stripHtml(post.excerpt)}
                    </p>
                  )}
                  <div className="mt-auto pt-4">
                    <ReadMoreLink label={t('news.readMore')} />
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </section>
    );
  };

  return (
    <>
      <SEO
        title={t('news.title')}
        description={t('news.description')}
        url={`/${routeLang}/news`}
        breadcrumb={[
          { label: t('nav.home'), to: `/${routeLang}` },
          { label: t('news.title') },
        ]}
      />

      {/* ---------------- Page header ---------------- */}
      <section className="border-b border-primary-100 bg-[#F7F8F5]">
        <div className="container-page py-12 md:py-8">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-700">
              {t('news.eyebrow')}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-primary-900 md:text-4xl">
              {t('news.title')}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
              {t('news.description')}
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container-page py-8 md:py-10">
        {/* ---------------- Category filter + search ---------------- */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {renderCategoryFilters()}
          {renderSearchBox()}
        </div>

        {loading ? (
          <Skeleton.News showFeatured={!hasFilter} />
        ) : error ? (
          <EmptyState
            icon={FiFileText}
            title={t('news.noPostsTitle')}
            description={t('news.noPostsDesc')}
          />
        ) : filteredPosts.length === 0 ? (
          hasFilter ? (
            <EmptyState
              icon={FiSearch}
              title={t('news.noResultsTitle')}
              description={t('news.noResultsDesc')}
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 rounded-xl border border-primary-100 bg-white px-5 py-2.5 text-sm font-medium text-primary-700 transition-colors hover:border-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                >
                  {t('news.clearSearch')}
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={FiFileText}
              title={t('news.noPostsTitle')}
              description={t('news.noPostsDesc')}
            />
          )
        ) : (
          <>
            {showFeatured && renderFeatured()}
            {renderLatest()}
          </>
        )}
      </div>
    </>
  );
};

export default News;
