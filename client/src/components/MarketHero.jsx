import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { motion } from 'framer-motion';

/**
 * Hero xanh đậm cho trang chi tiết thị trường: ảnh banner làm nền, badge tên
 * miền, breadcrumb, tiêu đề lớn và tagline/mô tả ngắn.
 */
const MarketHero = ({
  title,
  tagline,
  summary,
  breadcrumb = [],
  imageUrl,
  domain,
}) => {
  return (
    <section className="relative overflow-hidden bg-primary-900 text-white">
      {imageUrl && (
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src={imageUrl}
            alt=""
            className="w-full h-full object-cover opacity-40"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-950 via-primary-900/90 to-primary-900/50" />
        </div>
      )}

      <div className="relative container-page py-10 md:py-16 lg:py-20">
        {domain && (
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/85 backdrop-blur-sm"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            {domain}
          </motion.span>
        )}

        {breadcrumb.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-white/65"
          >
            {breadcrumb.map((item, idx) => {
              const isLast = idx === breadcrumb.length - 1;
              return (
                <span key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
                  {item.to && !isLast ? (
                    <Link
                      to={item.to}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-white/90' : ''}>
                      {item.label}
                    </span>
                  )}
                  {!isLast && <FiChevronRight size={11} aria-hidden="true" />}
                </span>
              );
            })}
          </nav>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="mt-4 max-w-3xl text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] tracking-tight"
        >
          {title}
        </motion.h1>

        {(tagline || summary) && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-4 max-w-2xl text-sm md:text-base leading-relaxed text-white/80"
          >
            {tagline || summary}
          </motion.p>
        )}
      </div>
    </section>
  );
};

export default MarketHero;
