import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiX, FiDownload } from 'react-icons/fi';
import clientApi from '../api/clientApi';
import { useToast } from '../context/ToastContext';
import { lockBodyScroll } from '../utils/scrollLock';

const Z_INDEX = 2147483000;

const PHONE_REGEX = /^[0-9+\s().-]{8,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = { name: '', email: '', phone: '', company: '' };

/**
 * Modal thu thập thông tin liên hệ trước khi tải file TDS.
 *
 * Khách không cần tài khoản; thông tin nhập ở đây được gửi kèm lượt tải
 * để đội ngũ tư vấn có thể liên hệ lại.
 */
const TdsDownloadModal = ({ open, target, initialContact, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Mở modal thì điền sẵn thông tin đã nhập ở lần trước (nếu có).
  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY, ...(initialContact || {}) });
    setErrors({});
  }, [open, initialContact]);

  // Khoá cuộn trang khi modal mở.
  useEffect(() => {
    if (!open) return undefined;
    return lockBodyScroll();
  }, [open]);

  // ESC để đóng.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = t('tds.errors.name');
    if (!form.email.trim()) next.email = t('tds.errors.email');
    else if (!EMAIL_REGEX.test(form.email.trim())) next.email = t('tds.errors.email');
    if (!form.phone.trim()) next.phone = t('tds.errors.phone');
    else if (!PHONE_REGEX.test(form.phone.trim())) next.phone = t('tds.errors.phone');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || !target) return;

    setLoading(true);
    try {
      const payload = {
        productId: target.productId,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        company: form.company.trim(),
      };
      const res = await clientApi.recordTdsDownload(payload);
      const url = res.data?.data?.tdsUrl || target.tdsUrl;
      onSuccess(payload);
      window.open(url, '_blank', 'noopener,noreferrer');
      toast.success(t('tds.success'));
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || t('tds.errors.failed'));
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (key) =>
    `input-field ${errors[key] ? 'border-red-400 focus:border-red-500' : ''}`;

  const modal = (
    <AnimatePresence>
      {open && (
        <div key="tds-download-root" style={{ position: 'fixed', inset: 0, zIndex: Z_INDEX }}>
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label={t('tds.close')}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 cursor-default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('tds.title')}
            className="absolute inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 sm:w-full sm:max-w-[460px] bg-white shadow-2xl flex flex-col max-h-[92vh] sm:max-h-none"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <h1 className="text-lg font-semibold text-primary">{t('tds.title')}</h1>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('tds.close')}
                className="p-2 text-gray-500 hover:text-primary transition-colors"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="px-5 pb-3">
              <p className="text-xs text-gray-500">{t('tds.subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 pb-6 space-y-3">
              <div>
                <label htmlFor="tds-name" className="block text-xs text-gray-600 mb-1">
                  {t('tds.name')} *
                </label>
                <input
                  id="tds-name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  className={fieldClass('name')}
                  placeholder={t('tds.namePlaceholder')}
                />
                {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="tds-email" className="block text-xs text-gray-600 mb-1">
                  {t('tds.email')} *
                </label>
                <input
                  id="tds-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  className={fieldClass('email')}
                  placeholder="email@example.com"
                />
                {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="tds-phone" className="block text-xs text-gray-600 mb-1">
                  {t('tds.phone')} *
                </label>
                <input
                  id="tds-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  className={fieldClass('phone')}
                  placeholder={t('tds.phonePlaceholder')}
                />
                {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="tds-company" className="block text-xs text-gray-600 mb-1">
                  {t('tds.company')}
                </label>
                <input
                  id="tds-company"
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  autoComplete="organization"
                  className="input-field"
                  placeholder={t('tds.companyPlaceholder')}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiDownload size={16} />
                {loading ? t('tds.downloading') : t('tds.submit')}
              </button>

              <p className="text-[11px] text-gray-400 text-center">{t('tds.note')}</p>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
};

export default TdsDownloadModal;
