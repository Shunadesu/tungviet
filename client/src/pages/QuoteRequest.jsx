import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiSend, FiAlertCircle, FiBox, FiLayers, FiInfo } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';
import { getLocalizedField } from '../utils/i18nField';
import { useFormAutosave } from '../hooks/useFormAutosave';
import { useQuoteFormValidation } from '../hooks/useQuoteFormValidation';
import { perfMark } from '../utils/perf';

const AUTOSAVE_KEY = 'quote-request-v1';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  company: '',
  productInfo: '',
  message: '',
};

/**
 * Trang yêu cầu báo giá — một form duy nhất.
 *
 * Không còn "giỏ yêu cầu báo giá": khách chỉ điền thông tin liên hệ và mô
 * tả sản phẩm cần được báo giá. Yêu cầu luôn được xử lý qua email.
 */
const QuoteRequest = () => {
  const { t, i18n } = useTranslation();
  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const [searchParams] = useSearchParams();

  const { getSaved, save, clear } = useFormAutosave(AUTOSAVE_KEY);
  const { errors, validateField, validate, clearErrors } = useQuoteFormValidation();

  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [marketContext, setMarketContext] = useState(null);
  const [lineContext, setLineContext] = useState(null);
  const [showResumeBanner, setShowResumeBanner] = useState(false);
  const [savedValues, setSavedValues] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const firstErrorRef = useRef(null);

  // Focus first error field when validation fails.
  useEffect(() => {
    const firstKey = Object.keys(errors)[0];
    if (firstKey && firstErrorRef.current) {
      firstErrorRef.current.focus();
    }
  }, [errors]);

  // Check for autosaved data on mount.
  useEffect(() => {
    const saved = getSaved();
    if (saved) {
      setSavedValues(saved);
      setShowResumeBanner(true);
    }
  }, []);

  // Restore autosaved data if user confirms.
  const handleResume = () => {
    if (savedValues) {
      setFormData({ ...EMPTY_FORM, ...savedValues });
      clearErrors();
    }
    setShowResumeBanner(false);
  };

  // Dismiss autosave banner and keep fresh form.
  const handleDismissResume = () => {
    setShowResumeBanner(false);
    setSavedValues(null);
    clear();
  };

  // Prefill product context (?product=<id>).
  useEffect(() => {
    const productId = searchParams.get('product');
    if (!productId) return;
    let cancelled = false;
    publicApi.getProduct(productId, lang).then((r) => {
      if (cancelled) return;
      const data = r?.data?.data;
      if (!data) return;
      const name = getLocalizedField(data, lang, 'name', 'nameEn');
      const details = [data.productCode, data.softeningPoint].filter(Boolean).join(' · ');
      const text = details ? `${name} (${details})` : name;
      setFormData((prev) => (prev.productInfo ? prev : { ...prev, productInfo: text }));
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [searchParams, lang]);

  // Prefill market context (?market=<id>).
  useEffect(() => {
    const marketId = searchParams.get('market');
    if (!marketId) return;
    let cancelled = false;
    publicApi.getMarketTree(marketId, lang).then((r) => {
      if (cancelled) return;
      const data = r?.data?.data;
      if (!data) return;
      const name = getLocalizedField(data, lang, 'title', 'titleEn');
      setMarketContext({ id: data._id, name });
      setFormData((prev) =>
        prev.productInfo
          ? prev
          : {
              ...prev,
              productInfo:
                lang === 'en'
                  ? `Products for the "${name}" market`
                  : `Sản phẩm phục vụ thị trường "${name}"`,
            }
      );
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [searchParams, lang]);

  // Prefill product line context (?line=<categoryId>).
  useEffect(() => {
    const lineId = searchParams.get('line');
    if (!lineId) return;
    let cancelled = false;
    publicApi.getCategory(lineId, lang).then((r) => {
      if (cancelled) return;
      const data = r?.data?.data;
      if (!data) return;
      const name = getLocalizedField(data, lang, 'name', 'nameEn');
      setLineContext({ id: data._id, name });
      setFormData((prev) =>
        prev.productInfo
          ? prev
          : {
              ...prev,
              productInfo:
                lang === 'en'
                  ? `Products from the "${name}" product line`
                  : `Sản phẩm thuộc dòng "${name}"`,
            }
      );
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [searchParams, lang]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      save(next);
      return next;
    });
    // Clear error on edit.
    if (errors[name]) {
      validateField(name, value, lang);
    }
  };

  // Validate on blur for immediate feedback.
  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    validateField(name, value, lang);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validate(formData, lang)) return;

    setSubmitError('');
    setSending(true);
    perfMark('quote-submit', 'start');

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        company: formData.company.trim(),
        productInfo: formData.productInfo.trim(),
        message: formData.message.trim(),
        // Yêu cầu báo giá luôn được xử lý qua email.
        preferredContact: 'email',
        market: marketContext?.name || '',
        productType: lineContext?.name || '',
      };
      await publicApi.submitQuote(payload);
      clear(); // remove autosave on success
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.response?.data?.message || t('quoteSection.error') || 'Gửi yêu cầu thất bại. Vui lòng thử lại.');
    } finally {
      setSending(false);
      perfMark('quote-submit', 'end');
    }
  };

  const handleSendAnother = () => {
    setSubmitted(false);
    setFormData(EMPTY_FORM);
    clear();
  };

  useEffect(() => { document.title = t('quote.title'); }, [t]);

  const fieldClass = (name) =>
    `input-field w-full text-sm transition-colors ${
      errors[name]
        ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200'
        : 'focus:border-primary focus:ring-primary/20'
    }`;

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md mx-auto">
          <FiCheckCircle size={72} className="mx-auto text-green-500 mb-3" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('quote.success')}</h2>
          <p className="text-sm text-gray-600 mb-1">{t('quote.successDetail')}</p>
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            <Link to={`/${lang}/products`} className="btn-secondary text-sm">{t('quote.browseProducts')}</Link>
            <button onClick={handleSendAnother} className="btn-primary text-sm">{t('quote.sendAnother')}</button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen pb-8">
      <SEO title={t('quote.title')} description={t('quote.subtitle')} url={`/${lang}/quote`} noindex />

      {/* Page header */}
      <div className="bg-primary text-white py-4">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-lg font-semibold">{t('quote.title')}</h1>
          <p className="text-xs text-white/70">{t('quote.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Resume banner */}
          {showResumeBanner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mb-4 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm"
            >
              <p className="text-blue-800">
              {lang === 'en'
                ? 'We saved a draft from your last visit. Restore it?'
                : 'Chúng tôi đã lưu bản nháp từ lần trước. Khôi phục thông tin?'}
              </p>
              <div className="flex gap-2 ml-4 flex-shrink-0">
                <button onClick={handleResume} className="text-xs px-3 py-1.5 bg-primary text-white rounded-lg hover:opacity-90">
                {lang === 'en' ? 'Restore' : 'Khôi phục'}
                </button>
                <button onClick={handleDismissResume} className="text-xs px-3 py-1.5 border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-100">
                {lang === 'en' ? 'Skip' : 'Bỏ qua'}
                </button>
              </div>
            </motion.div>
        )}

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
          noValidate
        >
          <div className="px-5 pt-5 pb-3 border-b border-gray-50">
            <h2 className="text-base font-semibold text-gray-900">{t('quote.formTitle')}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{t('quote.formSubtitle')}</p>

            {/* Context tags */}
            {(marketContext || lineContext) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {marketContext && (
                  <span className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-3 py-1.5 text-xs">
                    <FiBox size={12} />
                    <span>
                      {lang === 'en' ? 'Market' : 'Thị trường'}: <strong>{marketContext.name}</strong>
                    </span>
                  </span>
                )}

                {lineContext && (
                  <span className="inline-flex items-center gap-2 bg-primary-50 border border-primary/20 text-primary-800 rounded-lg px-3 py-1.5 text-xs">
                    <FiLayers size={12} />
                    <span>
                      {lang === 'en' ? 'Product line' : 'Dòng sản phẩm'}: <strong>{lineContext.name}</strong>
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="px-5 py-5 space-y-3">
            {/* Name */}
            <div>
              <label htmlFor="q-name" className="block text-xs font-medium text-gray-700 mb-1">
                {t('quote.fullName')} *
              </label>
              <input
                ref={Object.keys(errors)[0] === 'name' ? firstErrorRef : undefined}
                id="q-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleFieldBlur}
                autoComplete="name"
                aria-describedby={errors.name ? 'q-name-error' : undefined}
                aria-invalid={!!errors.name}
                className={fieldClass('name')}
                placeholder={t('quote.fullNamePlaceholder') || 'Nguyễn Văn A'}
              />
              {errors.name && (
                <p id="q-name-error" role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <FiAlertCircle size={11} /> {errors.name}
                </p>
              )}
            </div>

            {/* Email + Phone row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="q-email" className="block text-xs font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  ref={Object.keys(errors)[0] === 'email' ? firstErrorRef : undefined}
                  id="q-email"
                  type="email"
                  name="email"
                  value={formData.email}
                    onChange={handleChange}
                  onBlur={handleFieldBlur}
                  autoComplete="email"
                  inputMode="email"
                  aria-describedby={errors.email ? 'q-email-error' : undefined}
                  aria-invalid={!!errors.email}
                  className={fieldClass('email')}
                  placeholder="email@company.com"
                />
                {errors.email && (
                  <p id="q-email-error" role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <FiAlertCircle size={11} /> {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="q-phone" className="block text-xs font-medium text-gray-700 mb-1">
                  {t('quote.phone')} *
                </label>
                <input
                  ref={Object.keys(errors)[0] === 'phone' ? firstErrorRef : undefined}
                  id="q-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleFieldBlur}
                  autoComplete="tel"
                  inputMode="tel"
                  aria-describedby={errors.phone ? 'q-phone-error' : undefined}
                  aria-invalid={!!errors.phone}
                  className={fieldClass('phone')}
                  placeholder="0912 345 678"
                />
                {errors.phone && (
                  <p id="q-phone-error" role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <FiAlertCircle size={11} /> {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Company */}
            <div>
              <label htmlFor="q-company" className="block text-xs font-medium text-gray-700 mb-1">
                {t('quote.company')}
              </label>
              <input
                id="q-company"
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                onBlur={handleFieldBlur}
                autoComplete="organization"
                className={fieldClass('company')}
                placeholder={t('quote.companyPlaceholder') || 'Tên công ty (không bắt buộc)'}
              />
              {errors.company && (
                <p role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <FiAlertCircle size={11} /> {errors.company}
                </p>
              )}
            </div>

            {/* Product info */}
            <div>
              <label htmlFor="q-productInfo" className="block text-xs font-medium text-gray-700 mb-1">
                {t('quote.productInfo')} *
                <span className="text-gray-400 font-normal ml-1">
                  ({formData.productInfo.length}/{1000})
                </span>
              </label>
              <textarea
                ref={Object.keys(errors)[0] === 'productInfo' ? firstErrorRef : undefined}
                id="q-productInfo"
                name="productInfo"
                value={formData.productInfo}
                onChange={handleChange}
                onBlur={handleFieldBlur}
                rows={4}
                maxLength={1000}
                aria-describedby={errors.productInfo ? 'q-productInfo-error' : undefined}
                aria-invalid={!!errors.productInfo}
                className={`${fieldClass('productInfo')} resize-none`}
                placeholder={t('quote.productInfoPlaceholder')}
              />
              {errors.productInfo && (
                <p id="q-productInfo-error" role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <FiAlertCircle size={11} /> {errors.productInfo}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label htmlFor="q-message" className="block text-xs font-medium text-gray-700 mb-1">
                {t('quote.notes')}
                <span className="text-gray-400 font-normal ml-1">
                  ({formData.message.length}/1000)
                </span>
              </label>
              <textarea
                id="q-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                onBlur={handleFieldBlur}
                rows={3}
                maxLength={1000}
                aria-describedby={errors.message ? 'q-message-error' : undefined}
                aria-invalid={!!errors.message}
                className={`${fieldClass('message')} resize-none`}
                placeholder={t('quote.notesPlaceholder')}
              />
              {errors.message && (
                <p id="q-message-error" role="alert" className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <FiAlertCircle size={11} /> {errors.message}
                </p>
              )}
            </div>

            {/* Note about email channel */}
            <p className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-3">
              <FiInfo size={13} className="mt-0.5 flex-shrink-0 text-gray-400" />
              <span>{t('quote.emailChannelNote')}</span>
            </p>
          </div>

          {/* Submit error */}
          {submitError && (
            <div className="mx-5 mb-4 flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-100 rounded-lg p-3">
              <FiAlertCircle size={14} />
              <span>{submitError}</span>
            </div>
          )}

          {/* Submit */}
          <div className="px-5 pb-5">
              <button
              type="submit"
              disabled={sending}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {sending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {t('quote.submitting') || 'Đang gửi...'}
                </>
              ) : (
                <>
                  <FiSend size={16} />
                  {t('quote.submit')}
                </>
              )}
              </button>
          </div>
        </form>

          <p className="text-xs text-center text-gray-400 mt-3">
          <Link to={`/${lang}/products`} className="text-primary hover:underline">
            {t('quote.browseProducts')}
          </Link>
          </p>
      </div>
    </motion.div>
  );
};

export default QuoteRequest;
