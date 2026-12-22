import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';

/**
 * Hero xanh đậm cho trang /products (theo mockup):
 *
 *   ┌──────────────────────────────┬────────────────────┐
 *   │ breadcrumb                   │                    │
 *   │ Our Products                 │   HERO PRODUCT     │
 *   │ High-performance materials…  │   IMAGE            │
 *   └──────────────────────────────┴────────────────────┘
 *
 * Ảnh hero là tuỳ chọn: chưa có ảnh thật thì hiển thị khung placeholder để
 * bố cục vẫn khớp mockup.
 */
const ProductsHero = ({ title, subtitle, breadcrumb = [], image }) => (
  <section className="relative overflow-hidden bg-primary-dark">
    <div className="absolute inset-0">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary-light/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
    </div>

    <div className="relative container-page py-10 md:py-14 lg:py-16">
      {breadcrumb.length > 0 && (
        <nav className="flex items-center gap-1.5 text-xs mb-3 text-white/70">
          {breadcrumb.map((item, idx) => {
            const isLast = idx === breadcrumb.length - 1;
            return (
              <span key={idx} className="flex items-center gap-1.5">
                {item.to && !isLast ? (
                  <Link to={item.to} className="hover:text-white hover:underline transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className={isLast ? 'text-white font-medium' : ''}>{item.label}</span>
                )}
                {!isLast && <FiChevronRight size={12} />}
              </span>
            );
          })}
        </nav>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7"
        >
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            {title}
          </h1>
          {subtitle && (
            <div className="mt-3 text-sm md:text-base leading-relaxed max-w-xl text-white/80 [&_p]:m-0 [&_p+p]:mt-2">
              {subtitle}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-primary-50/90 flex items-center justify-center">
            {image ? (
              <img src={image} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Hero product image
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default ProductsHero;
