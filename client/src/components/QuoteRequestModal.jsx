import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiX, FiSend, FiCheckCircle, FiAlertCircle, FiPackage } from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { useQuoteFormValidation } from '../hooks/useQuoteFormValidation';
import { lockBodyScroll } from '../utils/scrollLock';

const Z_INDEX = 2147483000;

const EMPTY_FORM = { name: '', email: '', phone: '', message: '' };

/**
 * Modal "Yêu cầu báo giá" mở ngay tại trang đang xem (thay vì chuyển sang
 * trang /quote). Form gọn: họ tên, email, số điện thoại, ghi chú.
 *
 * Thông tin sản phẩm được tự điền từ sản phẩm đang bấm và hiển thị dạng chip
 * (không cho sửa), rồi gửi kèm payload lên API submitQuote.
 */
const QuoteRequestModal = ({ open, product, onClose }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'vi';
  const { errors, validateField, validate, clearErrors } = useQuoteFormValidation();

  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Dòng sản phẩm tóm tắt gửi kèm yêu cầu: tên + mã + điểm làm mềm.
  const productInfo = product
    ? [
        product.name,
        product.productCode,
        product.softeningPoint,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  // Mở modal thì reset form về trạng thái sạch.
  useEffect(() => {
    if (!open) return;
    setForm(EMPTY_FORM);
    setSubmitted(false);
    setSubmitError('');
    setSending(false);
    clearErrors();
  }, [open, product?._id]);

  // Khoá cuộn trang khi modal mở.
  useEffect(() => {
    if (!open) return undefined;
    return lockBodyScroll();
  }, [open]);

  // ESC để đóng (trừ khi đang gửi).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !sending) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, sending]);

  if (typeof document === 'undefined') return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) validateField(name, value, lang);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    validateField(name, value, lang);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate({ ...form, productInfo }, lang)) return;

    setSending(true);
    setSubmitError('');
    try {
      await publicApi.submitQuote({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        productInfo,
        // Báo giá luôn phản hồi qua email.
        preferredContact: 'email',
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
          t('quoteSection.error') ||
          'Gửi yêu cầu thất bại. Vui lòng thử lại.'
      );
    } finally {
      setSending(false);
    }
  };

  const fieldClass = (name) =>
    `input-field w-full text-sm transition-colors ${
      errors[name]
        ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200'
        : 'focus:border-primary focus:ring-primary/20'
    }`;

  const modal = (
    <AnimatePresence>
      {open && (
        <div key="quote-request-root" style={{ position: 'fixed', inset: 0, zIndex: Z_INDEX }}>
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label={t('quote.close')}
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
            aria-label={t('quote.modalTitle')}
            className="absolute inset-x-0 bottom-0 sm:inset-0 sm:m-auto sm:h-fit sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh]"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="flex items-start justify-between px-5 pt-4 pb-2">
              <div>
                <h2 className="text-lg font-semibold text-primary-900">{t('quote.modalTitle')}</h2>
                <p className="text-xs text-gray-500 mt-0.5">{t('quote.modalSubtitle')}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('quote.close')}
                className="p-2 -mr-1 -mt-1 text-gray-500 hover:text-primary transition-colors"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-5">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-8 text-center gap-3"
                >
                  <FiCheckCircle size={48} className="text-green-500" />
                  <p className="text-base font-medium text-gray-800">{t('quote.success')}</p>
                  <p className="text-sm text-gray-500">{t('quote.successDetail')}</p>
                  <button type="button" onClick={onClose} className="btn-primary text-sm mt-2">
                    {t('quote.close')}
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                  {productInfo && (
                    <div className="flex items-start gap-2 rounded-lg bg-primary-50 border border-primary/15 px-3 py-2.5 text-xs text-primary-800">
                      <FiPackage size={14} className="mt-0.5 flex-shrink-0" />
                      <span className="min-w-0">
                        <span className="font-semibold">{t('quote.selectedProduct')}: </span>
                        <span className="break-words">{productInfo}</span>
                      </span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="qm-name" className="block text-xs font-medium text-gray-700 mb-1">
                      {t('quote.fullName')} *
                    </label>
                    <input
                      id="qm-name"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="name"
                      aria-invalid={!!errors.name}
                      className={fieldClass('name')}
                      placeholder={t('quote.fullNamePlaceholder')}
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <FiAlertCircle size={11} /> {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="qm-email" className="block text-xs font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        id="qm-email"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        autoComplete="email"
                        inputMode="email"
                        aria-invalid={!!errors.email}
                        className={fieldClass('email')}
                        placeholder="email@company.com"
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                          <FiAlertCircle size={11} /> {errors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="qm-phone" className="block text-xs font-medium text-gray-700 mb-1">
                        {t('quote.phone')} *
                      </label>
                      <input
                        id="qm-phone"
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        autoComplete="tel"
                        inputMode="tel"
                        aria-invalid={!!errors.phone}
                        className={fieldClass('phone')}
                        placeholder="0912 345 678"
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                          <FiAlertCircle size={11} /> {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="qm-message" className="block text-xs font-medium text-gray-700 mb-1">
                      {t('quote.notes')}
                      <span className="text-gray-400 font-normal ml-1">({form.message.length}/1000)</span>
                    </label>
                    <textarea
                      id="qm-message"
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      rows={3}
                      maxLength={1000}
                      aria-invalid={!!errors.message}
                      className={`${fieldClass('message')} resize-none`}
                      placeholder={t('quote.notesPlaceholder')}
                    />
                    {errors.message && (
                      <p role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <FiAlertCircle size={11} /> {errors.message}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-100 rounded-lg p-2.5">
                      <FiAlertCircle size={13} />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {t('quote.submitting')}
                      </>
                    ) : (
                      <>
                        <FiSend size={15} />
                        {t('quote.submit')}
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
};

export default QuoteRequestModal;
