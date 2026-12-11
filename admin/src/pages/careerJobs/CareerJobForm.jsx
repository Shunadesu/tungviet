import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiSave,
  FiUpload,
  FiX,
  FiImage,
  FiExternalLink,
} from 'react-icons/fi';
import HeaderWithBreadcrumb from '../settings/HeaderWithBreadcrumb';
import RichEditor from '../../components/RichEditor';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

const EMPLOYMENT_OPTIONS = [
  { value: 'full-time', label: 'Toàn thời gian' },
  { value: 'part-time', label: 'Bán thời gian' },
  { value: 'internship', label: 'Thực tập' },
  { value: 'contract', label: 'Hợp đồng' },
];

const WORK_MODE_OPTIONS = [
  { value: 'onsite', label: 'Tại văn phòng' },
  { value: 'hybrid', label: 'Linh hoạt (hybrid)' },
  { value: 'remote', label: 'Từ xa (remote)' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'intern', label: 'Thực tập sinh' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Middle' },
  { value: 'senior', label: 'Senior' },
  { value: 'manager', label: 'Quản lý' },
];

const CURRENCY_OPTIONS = ['VND', 'USD', 'EUR'];

const emptyForm = () => ({
  title: { vi: '', en: '' },
  slug: '',
  department: { vi: '', en: '' },
  location: { vi: '', en: '' },
  employmentType: 'full-time',
  workMode: 'onsite',
  experienceLevel: 'mid',
  quantity: 1,
  salary: { min: '', max: '', currency: 'VND', negotiable: true },
  deadline: '',
  description: { vi: '', en: '' },
  requirements: { vi: '', en: '' },
  benefits: { vi: '', en: '' },
  imageUrl: '',
  tagsText: '',
  isActive: true,
  isFeatured: false,
  seoTitle: '',
  seoDescription: '',
});

/** Date -> "yyyy-mm-dd" cho input[type=date]. */
const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const LocaleField = ({ value, onChange, placeholder, multiline = false, rows = 3 }) => {
  const cls = 'input-field text-sm';
  if (multiline) {
    return (
      <div className="grid md:grid-cols-2 gap-3">
        <textarea
          value={value?.vi || ''}
          onChange={(e) => onChange({ ...value, vi: e.target.value })}
          placeholder={`${placeholder || ''} (VI)`}
          rows={rows}
          className={cls}
        />
        <textarea
          value={value?.en || ''}
          onChange={(e) => onChange({ ...value, en: e.target.value })}
          placeholder={`${placeholder || ''} (EN)`}
          rows={rows}
          className={cls}
        />
      </div>
    );
  }
  return (
    <div className="grid md:grid-cols-2 gap-3">
      <input
        type="text"
        value={value?.vi || ''}
        onChange={(e) => onChange({ ...value, vi: e.target.value })}
        placeholder="Tiếng Việt"
        className={cls}
      />
      <input
        type="text"
        value={value?.en || ''}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder="English"
        className={cls}
      />
    </div>
  );
};

const CareerJobForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [viewJob, setViewJob] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    if (isEditing) fetchJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await adminApi.getCareerJob(id);
      const job = res.data?.data;
      if (!job) throw new Error('not found');
      setViewJob(job);
      setForm({
        title: { vi: job.title?.vi || '', en: job.title?.en || '' },
        slug: job.slug || '',
        department: { vi: job.department?.vi || '', en: job.department?.en || '' },
        location: { vi: job.location?.vi || '', en: job.location?.en || '' },
        employmentType: job.employmentType || 'full-time',
        workMode: job.workMode || 'onsite',
        experienceLevel: job.experienceLevel || 'mid',
        quantity: job.quantity || 1,
        salary: {
          min: job.salary?.min ?? '',
          max: job.salary?.max ?? '',
          currency: job.salary?.currency || 'VND',
          negotiable: job.salary?.negotiable !== false,
        },
        deadline: toDateInput(job.deadline),
        description: { vi: job.description?.vi || '', en: job.description?.en || '' },
        requirements: { vi: job.requirements?.vi || '', en: job.requirements?.en || '' },
        benefits: { vi: job.benefits?.vi || '', en: job.benefits?.en || '' },
        imageUrl: job.imageUrl || '',
        tagsText: Array.isArray(job.tags) ? job.tags.join(', ') : '',
        isActive: job.isActive !== false,
        isFeatured: job.isFeatured === true,
        seoTitle: job.seoTitle || '',
        seoDescription: job.seoDescription || '',
      });
    } catch (err) {
      addNotification('Không tải được tin tuyển dụng', 'error');
      navigate('/career-jobs');
    } finally {
      setLoading(false);
    }
  };

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res.data?.url || res.data?.data?.url || '';
      if (url) set({ imageUrl: url });
      else addNotification('Upload ảnh thất bại', 'error');
    } catch {
      addNotification('Upload ảnh thất bại', 'error');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const buildPayload = () => {
    const toNum = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
    return {
      title: { vi: form.title.vi.trim(), en: form.title.en.trim() },
      slug: form.slug.trim(),
      department: { vi: form.department.vi.trim(), en: form.department.en.trim() },
      location: { vi: form.location.vi.trim(), en: form.location.en.trim() },
      employmentType: form.employmentType,
      workMode: form.workMode,
      experienceLevel: form.experienceLevel,
      quantity: Math.max(1, Number(form.quantity) || 1),
      salary: {
        min: toNum(form.salary.min),
        max: toNum(form.salary.max),
        currency: form.salary.currency || 'VND',
        negotiable: form.salary.negotiable !== false,
      },
      deadline: form.deadline ? new Date(form.deadline) : null,
      description: { vi: form.description.vi, en: form.description.en },
      requirements: { vi: form.requirements.vi, en: form.requirements.en },
      benefits: { vi: form.benefits.vi, en: form.benefits.en },
      imageUrl: form.imageUrl,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.vi.trim()) {
      addNotification('Tiêu đề (VI) là bắt buộc', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      if (isEditing) {
        await adminApi.updateCareerJob(id, payload);
        addNotification('Cập nhật tin tuyển dụng thành công');
      } else {
        await adminApi.createCareerJob(payload);
        addNotification('Thêm tin tuyển dụng thành công');
      }
      navigate('/career-jobs');
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <HeaderWithBreadcrumb
          title={isEditing ? 'Sửa tin tuyển dụng' : 'Thêm tin tuyển dụng'}
          breadcrumbs={[
            { label: 'Tuyển dụng', path: '/career-jobs' },
            { label: 'Tin tuyển dụng', path: '/career-jobs' },
            { label: isEditing ? 'Sửa' : 'Thêm mới' },
          ]}
        />
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </>
    );
  }

  return (
    <>
      <HeaderWithBreadcrumb
        title={isEditing ? 'Sửa tin tuyển dụng' : 'Thêm tin tuyển dụng'}
        breadcrumbs={[
          { label: 'Tuyển dụng', path: '/career-jobs' },
          { label: 'Tin tuyển dụng', path: '/career-jobs' },
          { label: isEditing ? 'Sửa' : 'Thêm mới' },
        ]}
        actions={
          viewJob?.slug ? (
            <Link
              to={`/career/${viewJob.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-1.5 text-xs"
            >
              <FiExternalLink size={13} />
              Xem trên website
            </Link>
          ) : null
        }
      />

      <div className="p-4 pt-3">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* ── Thông tin chính ── */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">
              Thông tin cơ bản
            </h3>

            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Tiêu đề vị trí (VI / EN) *
              </label>
              <LocaleField
                value={form.title}
                onChange={(v) => set({ title: v })}
                placeholder="VD: Nhân viên kinh doanh"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Slug (đường dẫn)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => set({ slug: e.target.value })}
                placeholder="Để trống để tự sinh từ tiêu đề — VD: nhan-vien-kinh-doanh"
                className="input-field text-sm w-full"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Phòng ban (VI / EN)
                </label>
                <LocaleField
                  value={form.department}
                  onChange={(v) => set({ department: v })}
                  placeholder="VD: Kinh doanh"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Địa điểm (VI / EN)
                </label>
                <LocaleField
                  value={form.location}
                  onChange={(v) => set({ location: v })}
                  placeholder="VD: Hà Nội"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Hình thức làm việc
                </label>
                <select
                  value={form.employmentType}
                  onChange={(e) => set({ employmentType: e.target.value })}
                  className="input-field text-sm w-full"
                >
                  {EMPLOYMENT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Chế độ làm việc
                </label>
                <select
                  value={form.workMode}
                  onChange={(e) => set({ workMode: e.target.value })}
                  className="input-field text-sm w-full"
                >
                  {WORK_MODE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Cấp bậc
                </label>
                <select
                  value={form.experienceLevel}
                  onChange={(e) => set({ experienceLevel: e.target.value })}
                  className="input-field text-sm w-full"
                >
                  {EXPERIENCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Số lượng
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(e) => set({ quantity: e.target.value })}
                  className="input-field text-sm w-full"
                />
              </div>
            </div>
          </div>

          {/* ── Lương & hạn nộp ── */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">
              Lương & hạn nộp
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Lương tối thiểu
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.salary.min}
                  onChange={(e) =>
                    set({ salary: { ...form.salary, min: e.target.value } })
                  }
                  placeholder="VD: 10000000"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Lương tối đa
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.salary.max}
                  onChange={(e) =>
                    set({ salary: { ...form.salary, max: e.target.value } })
                  }
                  placeholder="VD: 20000000"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Đơn vị tiền tệ
                </label>
                <select
                  value={form.salary.currency}
                  onChange={(e) =>
                    set({ salary: { ...form.salary, currency: e.target.value } })
                  }
                  className="input-field text-sm w-full"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Hạn nộp hồ sơ
                </label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => set({ deadline: e.target.value })}
                  className="input-field text-sm w-full"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.salary.negotiable}
                onChange={(e) =>
                  set({ salary: { ...form.salary, negotiable: e.target.checked } })
                }
                className="rounded w-4 h-4"
              />
              <span className="text-xs font-medium text-gray-700">
                Lương thương lượng (không công khai con số cụ thể)
              </span>
            </label>
          </div>

          {/* ── Ảnh cover ── */}
          <div className="card space-y-3">
            <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">
              Ảnh cover
            </h3>
            <div className="flex items-start gap-4">
              {form.imageUrl ? (
                <div className="relative shrink-0">
                  <img
                    src={form.imageUrl}
                    alt="cover"
                    className="w-40 h-24 rounded-lg object-cover border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => set({ imageUrl: '' })}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <FiX size={10} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-40 h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-primary hover:text-primary transition-colors"
                >
                  <FiImage size={20} />
                  <span className="text-[10px] mt-1">Chọn ảnh</span>
                </button>
              )}
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadingImage}
                  className="btn-secondary flex items-center gap-2 text-xs"
                >
                  <FiUpload size={13} />
                  {uploadingImage ? 'Đang tải...' : 'Tải ảnh lên'}
                </button>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => set({ imageUrl: e.target.value })}
                  placeholder="Hoặc dán URL ảnh"
                  className="input-field text-xs w-full mt-2"
                />
              </div>
            </div>
          </div>

          {/* ── Nội dung JD ── */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">
              Nội dung tin tuyển dụng
            </h3>

            {[
              { key: 'description', label: 'Mô tả công việc' },
              { key: 'requirements', label: 'Yêu cầu ứng viên' },
              { key: 'benefits', label: 'Quyền lợi' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  {label} (VI / EN)
                </label>
                <div className="grid md:grid-cols-2 gap-3">
                  <RichEditor
                    value={form[key].vi}
                    onChange={(v) => set({ [key]: { ...form[key], vi: v } })}
                    placeholder={`${label} (Tiếng Việt)`}
                  />
                  <RichEditor
                    value={form[key].en}
                    onChange={(v) => set({ [key]: { ...form[key], en: v } })}
                    placeholder={`${label} (English)`}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* ── Hiển thị & SEO ── */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-800 border-b pb-2">
              Hiển thị & SEO
            </h3>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => set({ isActive: e.target.checked })}
                  className="rounded w-4 h-4"
                />
                <span className="text-xs font-medium text-gray-700">
                  Hiển thị trên website
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => set({ isFeatured: e.target.checked })}
                  className="rounded w-4 h-4"
                />
                <span className="text-xs font-medium text-gray-700">
                  Tin nổi bật (ưu tiên trong section trang chủ)
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Tags (cách nhau dấu phẩy)
              </label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => set({ tagsText: e.target.value })}
                placeholder="VD: sales, B2B, tiếng Anh"
                className="input-field text-sm w-full"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  SEO title
                </label>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => set({ seoTitle: e.target.value })}
                  placeholder="Tiêu đề SEO (tùy chọn)"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  SEO description
                </label>
                <input
                  type="text"
                  value={form.seoDescription}
                  onChange={(e) => set({ seoDescription: e.target.value })}
                  placeholder="Mô tả SEO (tùy chọn)"
                  className="input-field text-sm w-full"
                />
              </div>
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/career-jobs')}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <FiArrowLeft size={16} /> Quay lại
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
            >
              <FiSave size={16} />
              {saving ? 'Đang lưu...' : isEditing ? 'Cập nhật' : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default CareerJobForm;
