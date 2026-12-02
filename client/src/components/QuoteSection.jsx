import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiPhone,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiPackage,
  FiClock,
  FiShield,
} from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import publicApi from '../api/publicApi';

const FEATURES = [
  { key: 'quality', icon: FiShield },
  { key: 'consult', icon: FiPackage },
  { key: 'fast', icon: FiClock },
];

const inputClass =
  'w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm bg-white';

const QuoteSection = ({ data, products, mainTrees }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    productInfo: '',
    productType: '',
    market: '',
  });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const setField = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (!form.email.trim()) return;
    if (!form.phone.trim()) return;
    if (!form.productInfo.trim()) {
      setError(t('quote.productInfoRequired'));
      return;
    }

    setSending(true);
    setError('');
    try {
      await publicApi.submitQuote(form);
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', productInfo: '', productType: '', market: '' });
    } catch {
      setError(t('quoteSection.error'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="relative bg-white py-12 md:py-16">
      {/* Decorative background image (admin-configured), kept faint so text stays readable */}
      {data?.backgroundUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: `url(${data.backgroundUrl})` }}
        />
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 lg:gap-10 items-start">

          {/* Left column (3/10) */}
          <div className="lg:col-span-3">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              {data?.title || t('quoteSection.title')}
            </h2>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              {data?.subtitle || t('quoteSection.subtitle')}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3">
              {FEATURES.map(({ key, icon: Icon }) => (
                <div key={key} className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-soft">
                  <span className="shrink-0 w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon size={18} className="text-primary" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {t(`quoteSection.features.${key}.title`)}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">
                      {t(`quoteSection.features.${key}.desc`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column (7/10) */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-primary-50 via-primary-50 to-primary-100/60 p-5 md:p-7">
            <div className="rounded-2xl bg-white p-5 md:p-6 shadow-card text-gray-800">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-8 text-center gap-3"
                >
                  <FiCheckCircle size={48} className="text-green-500" />
                  <p className="text-base font-medium text-gray-800">{t('quoteSection.success')}</p>
                  <p className="text-sm text-gray-500 px-2">{t('quoteSection.successDetail')}</p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-sm text-primary hover:underline mt-2"
                  >
                    {t('quoteSection.form.submitAgain')}
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {data?.title || t('quoteSection.title')}
                  </h3>

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      {t('quoteSection.form.name')} *
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setField('name', e.target.value)}
                      placeholder={t('quoteSection.form.namePlaceholder')}
                      className={inputClass}
                      required
                    />
                  </div>

                  {/* Email + Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('quoteSection.form.email')} *
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setField('email', e.target.value)}
                        placeholder={t('quoteSection.form.emailPlaceholder')}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('quoteSection.form.phone')} *
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setField('phone', e.target.value)}
                        placeholder={t('quoteSection.form.phonePlaceholder')}
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  {/* Product info */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      {t('quote.productInfo')} *
                    </label>
                    <textarea
                      value={form.productInfo}
                      onChange={(e) => setField('productInfo', e.target.value)}
                      rows={3}
                      maxLength={1000}
                      placeholder={t('quote.productInfoPlaceholder')}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  {/* Product type + Market */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('quoteSection.form.productType')}
                      </label>
                      <select
                        value={form.productType}
                        onChange={(e) => setField('productType', e.target.value)}
                        className={inputClass}
                      >
                        <option value="">{t('quoteSection.form.productTypePlaceholder')}</option>
                        {(products || []).map((p) => (
                          <option key={p._id} value={p.name}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('quoteSection.form.market')}
                      </label>
                      <select
                        value={form.market}
                        onChange={(e) => setField('market', e.target.value)}
                        className={inputClass}
                      >
                        <option value="">{t('quoteSection.form.marketPlaceholder')}</option>
                        {(mainTrees || []).map((m) => (
                          <option key={m._id} value={m.name}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="flex items-center gap-2 text-red-500 text-xs">
                      <FiAlertCircle size={14} />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {t('quoteSection.form.sending')}
                      </>
                    ) : (
                      <>
                        <FiSend size={16} />
                        {t('quoteSection.form.submit')}
                      </>
                    )}
                  </button>

                  {/* Hotlines */}
                  {data?.hotlines?.length > 0 && (
                    <div className="pt-2 border-t border-gray-100">
                      {data.hotlines.map((h, idx) => (
                        <a
                          key={idx}
                          href={`tel:${h.number}`}
                          className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors py-1"
                        >
                          <FiPhone size={14} />
                          <span className="font-medium">{h.label}:</span>
                          <span>{h.number}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default QuoteSection;
