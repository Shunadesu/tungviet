import { useRef, useState } from 'react';
import { FiX, FiUpload, FiSave, FiEye, FiArrowUpRight } from 'react-icons/fi';
import adminApi from '../../api/adminApi';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const DEFAULT_CTA = () => ({
  label: { vi: 'Khám phá doanh nghiệp', en: 'Explore our business' },
  href: '',
  style: 'solid',
});

/**
 * Slide hero trang chủ.
 *
 * Thiết kế mới chỉ dùng: ảnh nền, tiêu đề VI/EN và CTA. Các field cũ
 * (variant/height/theme/animation/overlay/eyebrow/description/scrollHint)
 * vẫn được giữ trong state với giá trị mặc định để không phá dữ liệu và
 * schema, nhưng không hiển thị trong form nữa.
 */
export const emptySlide = () => ({
  imageUrl: '',
  title: { vi: '', en: '' },
  description: { vi: '', en: '' },
  eyebrow: { vi: '', en: '' },
  ctaPrimary: DEFAULT_CTA(),
  ctaSecondary: null,
  active: true,
  // Legacy fields (không còn hiển thị)
  variant: 'fullscreen',
  theme: 'auto',
  scrollHint: true,
  height: 'large',
  animationPreset: 'fade-up',
  backgroundOverlay: 50,
});

const imageUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url}`;
};

/**
 * Mini preview - mô phỏng layout mới: nền xanh, khung ảnh có dots + bộ đếm,
 * tiêu đề trắng bên dưới và nút kem.
 */
const MiniPreview = ({ form }) => {
  const ctaLabel = form.ctaPrimary?.label?.vi || 'Khám phá doanh nghiệp';

  return (
    <div className="rounded-md overflow-hidden p-2 pb-4" style={{ backgroundColor: '#1B5E20' }}>
      <div
        className="relative aspect-[16/9] rounded-sm overflow-hidden bg-gray-200"
        style={{
          backgroundImage: form.imageUrl ? `url(${imageUrl(form.imageUrl)})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {!form.imageUrl && (
          <span className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400">
            Chưa có ảnh
          </span>
        )}
        <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
          <span className="text-[9px] font-semibold text-white tabular-nums">01 / 03</span>
        </div>
      </div>

      <div className="mt-3 px-2 text-center">
        <p className="text-sm font-bold leading-tight text-white line-clamp-2">
          {form.title?.vi || 'Tiêu đề slide'}
        </p>
        <span className="mt-2 inline-flex items-center gap-1 rounded bg-[#F5E9CC] px-2.5 py-1 text-[10px] font-semibold text-[#0D3311]">
          {ctaLabel}
          <FiArrowUpRight size={10} />
        </span>
      </div>
    </div>
  );
};

const HeroSlideForm = ({ form, setForm, editing, onSubmit, onClose, saving, addNotification }) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const handleLocaleField = (key, langCode, value) => setForm((prev) => ({
    ...prev,
    [key]: { ...(prev[key] || {}), [langCode]: value },
  }));

  const cta = form.ctaPrimary || DEFAULT_CTA();
  const handleCtaLabel = (langCode, value) => setForm((prev) => ({
    ...prev,
    ctaPrimary: {
      ...DEFAULT_CTA(),
      ...(prev.ctaPrimary || {}),
      label: { ...((prev.ctaPrimary || DEFAULT_CTA()).label || {}), [langCode]: value },
    },
  }));
  const handleCtaHref = (value) => setForm((prev) => ({
    ...prev,
    ctaPrimary: { ...DEFAULT_CTA(), ...(prev.ctaPrimary || {}), href: value },
  }));

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addNotification('Chỉ chấp nhận file ảnh', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        handleField('imageUrl', url);
        addNotification('Upload ảnh thành công');
      }
    } catch (err) {
      addNotification(err.response?.data?.message || 'Upload ảnh thất bại', 'error');
    } finally {
      setUploading(false);
    }
  };

  const onSubmitForm = (e) => {
    e.preventDefault();
    if (!form.imageUrl) {
      addNotification('Vui lòng upload ảnh cho slide', 'error');
      return;
    }
    onSubmit();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl my-6">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h2 className="text-sm font-semibold">{editing === 'new' ? 'Thêm slide mới' : 'Sửa slide'}</h2>
          <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <FiX size={18} />
          </button>
        </div>

        <form onSubmit={onSubmitForm} className="p-4">
          <div className="grid lg:grid-cols-[1fr,1fr] gap-5">
            {/* LEFT: form fields */}
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {/* Image upload */}
              <div>
                <label className="block text-xs font-medium mb-1">Ảnh nền *</label>
                <div className="flex items-start gap-3">
                  <div className="w-[200px] h-[100px] border rounded bg-gray-50 overflow-hidden flex items-center justify-center shrink-0">
                    {form.imageUrl ? (
                      <img src={imageUrl(form.imageUrl)} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-gray-400">Chưa có ảnh</span>
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn-secondary flex items-center gap-1 text-xs">
                      <FiUpload size={12} />
                      {uploading ? 'Đang upload...' : form.imageUrl ? 'Đổi ảnh' : 'Upload ảnh'}
                    </button>
                    {form.imageUrl && (
                      <button type="button" onClick={() => handleField('imageUrl', '')} className="block text-[10px] text-red-500 hover:underline">
                        Xoá ảnh
                      </button>
                    )}
                    <p className="text-[10px] text-gray-400">JPG / PNG / WebP, tối đa 5MB.</p>
                    <p className="text-[10px] text-gray-400">
                      Kích thước khuyến nghị: <span className="font-medium text-gray-500">1920 × 900 px</span> (tỉ lệ ~21:9, ảnh ngang).
                      Tối thiểu <span className="font-medium text-gray-500">1280 × 600 px</span> để không bị vỡ khi phóng to.
                    </p>
                  </div>
                </div>
              </div>

              {/* Title */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Tiêu đề (VI)</label>
                  <input type="text" value={form.title?.vi || ''} onChange={(e) => handleLocaleField('title', 'vi', e.target.value)} className="input-field" maxLength={200} placeholder="VD: Nguồn cung ổn định. Chất lượng cao." />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Title (EN)</label>
                  <input type="text" value={form.title?.en || ''} onChange={(e) => handleLocaleField('title', 'en', e.target.value)} className="input-field" maxLength={200} placeholder="VD: Stable Supply. High Quality." />
                </div>
              </div>

              {/* CTA */}
              <div className="border rounded p-3 bg-gray-50 space-y-2">
                <div>
                  <span className="text-xs font-medium">Nút CTA</span>
                  <p className="text-[10px] text-gray-400">
                    Để trống link để dùng mặc định trang Giới thiệu. Để trống nhãn để dùng "Explore our business".
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Nhãn VI" value={cta.label?.vi || ''} onChange={(e) => handleCtaLabel('vi', e.target.value)} className="input-field text-xs" maxLength={80} />
                  <input type="text" placeholder="Label EN" value={cta.label?.en || ''} onChange={(e) => handleCtaLabel('en', e.target.value)} className="input-field text-xs" maxLength={80} />
                </div>
                <input type="text" placeholder="Link (vd: /about, /products, /markets)" value={cta.href || ''} onChange={(e) => handleCtaHref(e.target.value)} className="input-field text-xs" maxLength={500} />
              </div>

              {/* Active */}
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input type="checkbox" checked={form.active !== false} onChange={(e) => handleField('active', e.target.checked)} className="rounded border-gray-300" />
                Slide đang hoạt động
              </label>
            </div>

            {/* RIGHT: preview */}
            <div className="lg:sticky lg:top-2 self-start">
              <div className="flex items-center gap-1 text-xs font-medium mb-1">
                <FiEye size={12} /> Preview
              </div>
              <MiniPreview form={form} />
              <p className="text-[10px] text-gray-400 mt-1">Preview hiển thị tiếng Việt. Thay đổi sẽ phản ánh ngay khi bạn chỉnh form.</p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 mt-3 border-t">
            <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded">Huỷ</button>
            <button type="submit" disabled={saving || uploading} className="btn-primary flex items-center gap-1 text-xs disabled:opacity-60">
              <FiSave size={14} />
              {saving ? 'Đang lưu...' : editing === 'new' ? 'Tạo slide' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HeroSlideForm;
