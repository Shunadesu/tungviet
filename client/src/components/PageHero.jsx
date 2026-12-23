import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { sanitizeHtml } from '../utils/sanitize';

/**
 * Banner hero dùng cho các trang con (Products list, Markets, About...).
 * Hỗ trợ breadcrumb, title, subtitle, background image hoặc gradient.
 */
const PageHero = ({
  title,
  subtitle,
  breadcrumb = [],
  background,
  align = 'left',
  children,
  media = null,
  className = '',
}) => {
  const isGradient = !background;
  const hasMedia = Boolean(media);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Background */}
      {background ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${background})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary-900/85 via-primary-900/70 to-primary-900/50" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-primary-50/50">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-100/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>
      )}

      <div
        className={`relative container-page py-8 md:py-10 lg:py-12 ${
          hasMedia
            ? 'md:grid md:grid-cols-2 md:items-center md:gap-8 lg:gap-12'
            : ''
        }`}
      >
        <div className="min-w-0">
          {breadcrumb.length > 0 && (
          <nav
            className={`flex items-center gap-1.5 text-xs mb-3 ${
              background ? 'text-white/80' : 'text-gray-500'
            }`}
          >
            {breadcrumb.map((item, idx) => {
              const isLast = idx === breadcrumb.length - 1;
              return (
                <span key={idx} className="flex items-center gap-1.5">
                  {item.to && !isLast ? (
                    <Link
                      to={item.to}
                      className={`transition-colors hover:underline ${
                        background ? 'hover:text-white' : 'hover:text-primary'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      className={
                        isLast
                          ? background
                            ? 'text-white font-medium'
                            : 'text-primary font-medium'
                          : ''
                      }
                    >
                      {item.label}
                    </span>
                  )}
                  {!isLast && <FiChevronRight size={12} />}
                </span>
              );
            })}
          </nav>
        )}

        <div className={align === 'center' ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className={`text-2xl md:text-3xl font-bold tracking-tight ${
              background ? 'text-white' : 'text-slate-900'
            }`}
          >
            {title}
          </motion.h1>

          {subtitle && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={`mt-2 text-sm md:text-base leading-relaxed max-w-2xl [&_p]:m-0 [&_p+p]:mt-2 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 ${
                background ? 'text-white/85' : 'text-slate-600'
              }`}
              {...(typeof subtitle === 'string' && /<[a-z][\s\S]*>/i.test(subtitle)
                ? { dangerouslySetInnerHTML: { __html: sanitizeHtml(subtitle) } }
                : { children: subtitle })}
            />
          )}

          {children && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className={`mt-4 ${align === 'center' ? 'flex justify-center' : ''}`}
            >
              {children}
            </motion.div>
          )}
        </div>
        </div>

        {hasMedia && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 md:mt-0 overflow-hidden rounded-xl shadow-card bg-gray-100 aspect-[16/10]"
          >
            {media}
          </motion.div>
        )}
      </div>
    </motion.section>
  );
};

export default PageHero;