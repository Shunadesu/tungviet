import { motion } from 'framer-motion';
import { cn } from '../utils/cn';

const variants = {
  left: 'text-left items-start',
  center: 'text-center items-center',
};

/**
 * Preset dùng chung cho tiêu đề các section trang chủ (Vì sao chọn, Ứng dụng,
 * Đối tác toàn cầu...) để mọi section có cùng typography và khoảng cách.
 */
export const HOME_HEADER_PROPS = {
  align: 'center',
  eyebrowClassName: 'text-[11px] md:text-xs uppercase tracking-[0.22em] text-primary-700',
  titleClassName: 'text-2xl md:text-3xl lg:text-4xl font-bold leading-tight text-primary-900',
  subtitleClassName: 'mx-auto max-w-2xl text-sm md:text-base text-slate-600',
  className: 'mx-auto mb-10 md:mb-12 max-w-3xl gap-3 md:gap-4',
};

const SectionHeader = ({
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  align = 'left',
  className = '',
  titleClassName = '',
  subtitleClassName = '',
  eyebrowClassName = '',
  accent = false,
  children,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className={cn('flex flex-col gap-2', variants[align], className)}
    >
      {eyebrow && (
        <div className="flex items-center gap-2">
          {Icon && (
            <span className="text-primary">
              <Icon size={14} />
            </span>
          )}
          <span className={cn('heading-eyebrow', eyebrowClassName)}>{eyebrow}</span>
        </div>
      )}
      <h2 className={cn('heading-section', titleClassName)}>{title}</h2>
      {accent && (
        <span
          aria-hidden="true"
          className={cn(
            'mt-1 block h-1 w-14 rounded-full bg-accent',
            align === 'center' && 'mx-auto'
          )}
        />
      )}
      {subtitle && (
        <p
          className={cn(
            'text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl',
            subtitleClassName
          )}
        >
          {subtitle}
        </p>
      )}
      {children}
    </motion.div>
  );
};

export default SectionHeader;
