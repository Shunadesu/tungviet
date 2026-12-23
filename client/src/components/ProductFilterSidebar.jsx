import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronDown, FiFilter, FiX } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

/**
 * Cột bộ lọc bên trái của trang sản phẩm (theo mockup).
 *
 *   Filter by
 *   ├─ Category      (Ngành hàng - MainTree, multi-select)
 *   ├─ Product line  (Dòng sản phẩm - Category, multi-select)
 *   ├─ Application   (Thị trường - MarketTree, multi-select)
 *   └─ Sắp xếp       (single-select)
 *
 * Trên desktop là cột sticky; trên mobile thu gọn thành nút "Bộ lọc" mở
 * bottom sheet. Toàn bộ giá trị đi qua `values` / `setParam` của
 * `useProductFilters`, không có state ngữ nghĩa mới.
 */

const Section = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 py-1 text-left"
      >
        <span className="text-sm font-semibold text-slate-900">{title}</span>
        <FiChevronDown
          size={14}
          className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="pt-2 space-y-0.5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OptionRow = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    role="option"
    aria-selected={active}
    className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors ${
      active
        ? 'bg-primary-50 text-primary font-medium'
        : 'text-slate-600 hover:bg-gray-50 hover:text-slate-900'
    }`}
  >
    {label}
  </button>
);

const ProductFilterSidebar = ({
  values,
  setParam,
  mainTrees = [],
  productLines = [],
  marketTrees = [],
  sort = '',
  onSortChange,
}) => {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const selectedIndustries = Array.isArray(values.industries) ? values.industries : [];
  const selectedMarkets = Array.isArray(values.market) ? values.market : [];
  const selectedProductLines = Array.isArray(values.productLines) ? values.productLines : [];

  // Dòng sản phẩm hiển thị: thu hẹp theo ngành hàng đang chọn (nếu có).
  const visibleProductLines = selectedIndustries.length
    ? productLines.filter((p) =>
        selectedIndustries.includes(
          String(typeof p.mainTree === 'object' ? p.mainTree?._id : p.mainTree)
        )
      )
    : productLines;

  const toggleMulti = (key, id) => {
    const current =
      key === 'industries'
        ? selectedIndustries
        : key === 'productLines'
          ? selectedProductLines
          : selectedMarkets;
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setParam(key, next);
  };

  const filterBody = (
    <div className="space-y-4">
      <Section title={t('product.filter.mainTree')}>
        <OptionRow
          label={t('product.filter.all')}
          active={selectedIndustries.length === 0}
          onClick={() => setParam('industries', [])}
        />
        {mainTrees.map((m) => (
          <OptionRow
            key={m._id}
            label={m.nameEn || m.name || m._id}
            active={selectedIndustries.includes(m._id)}
            onClick={() => toggleMulti('industries', m._id)}
          />
        ))}
      </Section>

      <Section title={t('product.filter.productLine')}>
        <OptionRow
          label={t('product.filter.all')}
          active={selectedProductLines.length === 0}
          onClick={() => setParam('productLines', [])}
        />
        {visibleProductLines.map((p) => (
          <OptionRow
            key={p._id}
            label={p.nameEn || p.name || p._id}
            active={selectedProductLines.includes(String(p._id))}
            onClick={() => toggleMulti('productLines', String(p._id))}
          />
        ))}
      </Section>

      <Section title={t('nav.marketTrees')}>
        <OptionRow
          label={t('product.filter.all')}
          active={selectedMarkets.length === 0}
          onClick={() => setParam('market', [])}
        />
        {marketTrees.map((m) => (
          <OptionRow
            key={m._id}
            label={m.titleEn || m.title || m._id}
            active={selectedMarkets.includes(m._id)}
            onClick={() => toggleMulti('market', m._id)}
          />
        ))}
      </Section>

      <Section title={t('product.sort.title')}>
        {[
          ['', t('product.sort.default')],
          ['name_asc', t('product.sort.nameAsc')],
          ['name_desc', t('product.sort.nameDesc')],
          ['newest', t('product.sort.newest')],
          ['popularity', t('product.sort.popular')],
        ].map(([value, label]) => (
          <OptionRow
            key={value || 'default'}
            label={label}
            active={(sort || '') === value}
            onClick={() => onSortChange(value)}
          />
        ))}
      </Section>
    </div>
  );

  return (
    <>
      {/* Mobile: nút mở sheet */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-slate-700 hover:border-primary hover:text-primary transition-colors"
      >
        <FiFilter size={14} />
        {t('product.filter.title')}
      </button>

      {/* Desktop: cột sticky */}
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-24 bg-white border border-gray-100 rounded-2xl p-5">
          <h2 className="heading-eyebrow mb-4">{t('product.filter.filterBy')}</h2>
          {filterBody}
        </div>
      </aside>

      {/* Mobile: bottom sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="lg:hidden fixed inset-x-0 bottom-0 max-h-[85vh] bg-white rounded-t-2xl shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <FiFilter size={16} className="text-primary" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    {t('product.filter.title')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={t('common.close')}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                >
                  <FiX size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">{filterBody}</div>

              <div className="border-t border-gray-100 px-5 py-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-full btn-primary"
                >
                  {t('product.filter.apply')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductFilterSidebar;
