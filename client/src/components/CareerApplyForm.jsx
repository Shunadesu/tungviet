import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiSend, FiCheckCircle, FiAlertCircle, FiPaperclip } from 'react-icons/fi';
import publicApi from '../api/publicApi';
import { SUPPORTED_LOCALES } from '../i18n';

const MAX_CV_SIZE = 10 * 1024 * 1024;

const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  coverLetter: '',
  consent: false,
});

/**
 * CareerApplyForm - form nộp hồ sơ ứng tuyển kèm CV (PDF ≤ 10MB).
 * Dùng ở trang chi tiết vị trí. Gửi multipart tới /client/career-applications.
 */
const CareerApplyForm = ({ jobId, jobTitle }) => {
  const { t } = useTranslation();
  const { lang: urlLang } = useParams();
  const lang = SUPPORTED_LOCALES.includes(urlLang) ? urlLang : 'vi';

  const [form, setForm] = useState(emptyForm());
  const [cvFile, setCvFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successCode, setSuccessCode] = useState('');

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const onPickCv = (e) => {
    const file = e.target.files?.[0];
    setError('');
    if (!file) {
      setCvFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError(lang === 'en' ? 'CV must be a PDF file.' : 'CV phải là file PDF.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_CV_SIZE) {
      setError(
        lang === 'en'
          ? 'CV must be smaller than 10MB.'
          : 'CV phải nhỏ hơn 10MB.'
      );
      e.target.value = '';
      return;
    }
    setCvFile(file);
  };

  const validate = () => {
    if (!form.name.trim()) return lang === 'en' ? 'Please enter your name.' : 'Vui lòng nhập họ tên.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return lang === 'en' ? 'Please enter a valid email.' : 'Vui lòng nhập email hợp lệ.';
    if (form.phone && !/^[0-9+\s().-]{8,20}$/.test(form.phone))
      return lang === 'en' ? 'Please enter a valid phone number.' : 'Số điện thoại không hợp lệ.';
    if (!cvFile) return lang === 'en' ? 'Please attach your CV.' : 'Vui lòng đính kèm CV.';
    if (!form.consent) return t('career.requiredConsent');
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      if (jobId) fd.append('jobId', jobId);
      fd.append('name', form.name.trim());
      fd.append('email', form.email.trim());
      fd.append('phone', form.phone.trim());
      fd.append('coverLetter', form.coverLetter.trim());
      fd.append('consent', 'true');
      fd.append('cv', cvFile);

      const res = await publicApi.applyCareerJob(fd);
      const code = res.data?.data?.code || '';
      setSuccessCode(code);
      setForm(emptyForm());
      setCvFile(null);
    } catch (err) {
      setError(
        err.response?.data?.message || t('career.applyError')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successCode) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <FiCheckCircle size={32} className="mx-auto text-green-600" />
        <p className="mt-3 text-sm font-semibold text-green-800">
          {t('career.applySuccess')}
        </p>
        {successCode && (
          <p className="mt-1 text-xs text-green-700">
            {lang === 'en' ? 'Reference code' : 'Mã hồ sơ'}: <strong>{successCode}</strong>
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-100 bg-white p-5 md:p-6 shadow-sm space-y-4"
    >
      <div>
        <h3 className="text-lg font-bold text-slate-900">{t('career.apply')}</h3>
        {jobTitle && (
          <p className="mt-0.5 text-sm text-slate-500">{jobTitle}</p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            {t('career.fullName')} *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => set({ name: e.target.value })}
            className="input-field text-sm w-full"
            placeholder={lang === 'en' ? 'Your name' : 'Họ và tên của bạn'}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            {t('career.email')} *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => set({ email: e.target.value })}
            className="input-field text-sm w-full"
            placeholder="email@example.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          {t('career.phone')}
        </label>
        <input
          type="tel"
          value={form.phone}
          onChange={(e) => set({ phone: e.target.value })}
          className="input-field text-sm w-full"
          placeholder="09xxxxxxxx"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          {t('career.coverLetter')}
        </label>
        <textarea
          value={form.coverLetter}
          onChange={(e) => set({ coverLetter: e.target.value })}
          rows={4}
          className="input-field text-sm w-full"
          placeholder={
            lang === 'en'
              ? 'Tell us why you are a great fit...'
              : 'Giới thiệu ngắn gọn về bản thân và lý do bạn phù hợp...'
          }
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          {t('career.cv')} *
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2.5 cursor-pointer hover:border-primary transition-colors">
          <FiPaperclip size={15} className="text-gray-400" />
          <span className="text-xs text-gray-600 truncate">
            {cvFile ? cvFile.name : lang === 'en' ? 'Choose a PDF file' : 'Chọn file PDF'}
          </span>
          <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={onPickCv} />
        </label>
      </div>

      <label className="flex items-start gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.consent}
          onChange={(e) => set({ consent: e.target.checked })}
          className="rounded w-4 h-4 mt-0.5"
        />
        <span className="text-xs text-gray-600 leading-relaxed">
          {t('career.consent')}
        </span>
      </label>

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 text-red-600 px-3 py-2">
          <FiAlertCircle size={15} className="mt-0.5 shrink-0" />
          <span className="text-xs">{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3 disabled:opacity-60"
      >
        <FiSend size={15} />
        {submitting ? t('career.submitting') : t('career.submit')}
      </button>
    </form>
  );
};

export default CareerApplyForm;
