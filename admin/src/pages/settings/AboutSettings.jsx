import { useEffect, useState, useRef } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiArrowUp, FiArrowDown, FiX, FiUpload, FiEye, FiEyeOff, FiSave } from 'react-icons/fi';
import HeaderWithBreadcrumb from './HeaderWithBreadcrumb';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const emptyAboutSlide = () => ({ imageUrl: '', title: { vi: '', en: '' }, subtitle: { vi: '', en: '' }, active: true });

// ── Tab 1: About Slides ────────────────────────────────────────────────────────
function AboutSlidesTab({ slides, onReload }) {
  const { addNotification } = useNotification();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyAboutSlide());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const imageUrl = (url) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `${API_BASE_URL}${url}`;
  };

  const openCreate = () => { setForm(emptyAboutSlide()); setEditing('new'); };
  const openEdit = (slide) => {
    setForm({
      imageUrl: slide.imageUrl || '',
      title: { vi: slide.title?.vi || '', en: slide.title?.en || '' },
      subtitle: { vi: slide.subtitle?.vi || '', en: slide.subtitle?.en || '' },
      active: slide.active !== false,
    });
    setEditing(slide._id);
  };
  const closeForm = () => { setEditing(null); setForm(emptyAboutSlide()); };
  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const setLocale = (k, lang, v) => setForm((p) => ({ ...p, [k]: { ...(p[k] || {}), [lang]: v } }));

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { addNotification('Chỉ chấp nhận file ảnh', 'error'); return; }
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) { setField('imageUrl', url); addNotification('Upload ảnh thành công'); }
    } catch (err) {
      addNotification(err.response?.data?.message || 'Upload ảnh thất bại', 'error');
    } finally { setUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.imageUrl) { addNotification('Vui lòng upload ảnh cho slide', 'error'); return; }
    setSaving(true);
    try {
      if (editing === 'new') { await adminApi.addAboutSlide(form); addNotification('Thêm slide thành công'); }
      else { await adminApi.updateAboutSlide(editing, form); addNotification('Cập nhật slide thành công'); }
      closeForm();
      await onReload();
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu slide thất bại', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (slide) => {
    if (!window.confirm(`Xoá slide "${slide.title?.vi || slide.imageUrl}"?`)) return;
    try { await adminApi.deleteAboutSlide(slide._id); addNotification('Xoá slide thành công'); await onReload(); }
    catch (err) { addNotification(err.response?.data?.message || 'Xoá slide thất bại', 'error'); }
  };

  const toggleActive = async (slide) => {
    try { await adminApi.updateAboutSlide(slide._id, { active: !(slide.active !== false) }); await onReload(); }
    catch (err) { addNotification(err.response?.data?.message || 'Cập nhật trạng thái thất bại', 'error'); }
  };

  const move = async (index, delta) => {
    const next = slides.slice();
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    try { await adminApi.reorderAboutSlides(next.map((s) => s._id)); await onReload(); }
    catch (err) { addNotification(err.response?.data?.message || 'Sắp xếp thất bại', 'error'); }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-gray-500">Quản lý ảnh hero (Swiper) cho trang Giới thiệu. Nên dùng ảnh landscape tỉ lệ 16:9.</p>
        <button type="button" onClick={openCreate} className="btn-primary flex items-center gap-1 text-xs whitespace-nowrap">
          <FiPlus size={14} /> Thêm slide
        </button>
      </div>

      {slides.length === 0 ? (
        <div className="card text-center py-10 text-xs text-gray-500">
          Chưa có slide nào. Bấm "Thêm slide" để tạo slide đầu tiên.
        </div>
      ) : (
        <div className="space-y-2">
          {slides.map((slide, idx) => (
            <div key={slide._id} className="card flex items-center gap-3 p-3">
              <img src={imageUrl(slide.imageUrl)} alt="" className="w-32 h-16 object-cover rounded border bg-gray-50 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{slide.title?.vi || <em className="text-gray-400">(chưa có tiêu đề VI)</em>}</p>
                {slide.subtitle?.vi && <p className="text-xs text-gray-500 truncate">{slide.subtitle.vi}</p>}
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${slide.active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}>
                    {slide.active !== false ? 'Hiển thị' : 'Đã ẩn'}
                  </span>
                  <span className="text-[10px] text-gray-400">Thứ tự: {slide.order ?? idx}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-2 text-gray-500 hover:text-primary disabled:opacity-30" title="Lên"><FiArrowUp size={14} /></button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === slides.length - 1} className="p-2 text-gray-500 hover:text-primary disabled:opacity-30" title="Xuống"><FiArrowDown size={14} /></button>
                <button type="button" onClick={() => toggleActive(slide)} className="p-2 text-gray-500 hover:text-primary" title={slide.active !== false ? 'Ẩn' : 'Hiện'}>{slide.active !== false ? <FiEyeOff size={14} /> : <FiEye size={14} />}</button>
                <button type="button" onClick={() => openEdit(slide)} className="p-2 text-gray-500 hover:text-primary" title="Sửa"><FiEdit2 size={14} /></button>
                <button type="button" onClick={() => handleDelete(slide)} className="p-2 text-red-500 hover:bg-red-50 rounded" title="Xoá"><FiTrash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) closeForm(); }}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl my-6">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h2 className="text-sm font-semibold">{editing === 'new' ? 'Thêm slide mới' : 'Sửa slide'}</h2>
              <button type="button" onClick={closeForm} className="p-1 text-gray-400 hover:text-gray-600"><FiX size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Ảnh nền *</label>
                <div className="flex items-start gap-3">
                  <div className="w-48 h-24 border rounded bg-gray-50 overflow-hidden flex items-center justify-center shrink-0">
                    {form.imageUrl ? <img src={imageUrl(form.imageUrl)} alt="preview" className="w-full h-full object-cover" /> : <span className="text-[10px] text-gray-400">Chưa có ảnh</span>}
                  </div>
                  <div className="flex-1 space-y-1">
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn-secondary flex items-center gap-1 text-xs">
                      <FiUpload size={12} />{uploading ? 'Đang upload...' : form.imageUrl ? 'Đổi ảnh' : 'Upload ảnh'}
                    </button>
                    {form.imageUrl && <button type="button" onClick={() => setField('imageUrl', '')} className="block text-[10px] text-red-500 hover:underline">Xoá ảnh</button>}
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Tiêu đề (VI)</label>
                  <input type="text" value={form.title.vi} onChange={(e) => setLocale('title', 'vi', e.target.value)} className="input-field" placeholder="VD: Về Tùng Việt" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Title (EN)</label>
                  <input type="text" value={form.title.en} onChange={(e) => setLocale('title', 'en', e.target.value)} className="input-field" placeholder="About  Tungviet" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Phụ đề (VI)</label>
                  <input type="text" value={form.subtitle.vi} onChange={(e) => setLocale('subtitle', 'vi', e.target.value)} className="input-field" placeholder="Mô tả ngắn" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Subtitle (EN)</label>
                  <input type="text" value={form.subtitle.en} onChange={(e) => setLocale('subtitle', 'en', e.target.value)} className="input-field" placeholder="Short description" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input type="checkbox" checked={form.active} onChange={(e) => setField('active', e.target.checked)} className="rounded border-gray-300" />
                Hiển thị slide này
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={closeForm} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded">Huỷ</button>
                <button type="submit" disabled={saving || uploading} className="btn-primary flex items-center gap-1 text-xs disabled:opacity-60">
                  <FiSave size={14} />{saving ? 'Đang lưu...' : editing === 'new' ? 'Tạo slide' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// ── Tab 2: Cấu hình giới thiệu ────────────────────────────────────────────────
const emptyCompanyParagraph = () => ({ vi: '', en: '' });

const initCompanyForm = (about) => {
  const company = about?.company || {};
  const paragraphs = (company.paragraphs || [])
    .map((p) => ({ vi: p?.vi || '', en: p?.en || '' }));
  return {
    eyebrow: { vi: company.eyebrow?.vi || '', en: company.eyebrow?.en || '' },
    title: { vi: company.title?.vi || '', en: company.title?.en || '' },
    paragraphs: paragraphs.length
      ? paragraphs
      : [emptyCompanyParagraph(), emptyCompanyParagraph(), emptyCompanyParagraph()],
    imageUrl: company.imageUrl || '',
    image2Url: company.image2Url || '',
  };
};

function CompanyIntroTab({ about, onReload }) {
  const { addNotification } = useNotification();
  const [form, setForm] = useState(() => initCompanyForm(about));
  const [uploadingKey, setUploadingKey] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileInputRefs = useRef({});

  const setText = (key, lang, value) =>
    setForm((p) => ({ ...p, [key]: { ...(p[key] || {}), [lang]: value } }));

  const setParagraph = (idx, lang, value) =>
    setForm((p) => ({
      ...p,
      paragraphs: p.paragraphs.map((row, i) => (i === idx ? { ...row, [lang]: value } : row)),
    }));

  const addParagraph = () =>
    setForm((p) => ({ ...p, paragraphs: [...p.paragraphs, emptyCompanyParagraph()] }));

  const removeParagraph = (idx) =>
    setForm((p) => ({ ...p, paragraphs: p.paragraphs.filter((_, i) => i !== idx) }));

  const handleFileChange = async (key, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addNotification('Chỉ chấp nhận file ảnh', 'error');
      return;
    }
    setUploadingKey(key);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        setForm((p) => ({ ...p, [key]: url }));
        addNotification('Upload ảnh thành công');
      }
    } catch (err) {
      addNotification(err.response?.data?.message || 'Upload ảnh thất bại', 'error');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const paragraphs = form.paragraphs
        .map((row) => ({ vi: (row.vi || '').trim(), en: (row.en || '').trim() }))
        .filter((row) => row.vi || row.en);
      await adminApi.updateAbout({
        company: {
          eyebrow: { vi: form.eyebrow.vi, en: form.eyebrow.en },
          title: { vi: form.title.vi, en: form.title.en },
          paragraphs,
          imageUrl: form.imageUrl,
          image2Url: form.image2Url,
        },
      });
      addNotification('Lưu cấu hình giới thiệu thành công');
      await onReload();
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  const renderImageField = (key, label, hint, ratioClass) => {
    const isUploading = uploadingKey === key;
    const value = form[key] || '';
    return (
      <div>
        <label className="block text-xs font-medium mb-1">{label}</label>
        <p className="text-[10px] text-gray-500 mb-1">{hint}</p>
        <div className="flex items-start gap-3">
          <div className={`${ratioClass} border rounded bg-gray-50 overflow-hidden flex items-center justify-center shrink-0`}>
            {value ? (
              <img src={toImageUrl(value)} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[10px] text-gray-400">Chưa có ảnh</span>
            )}
          </div>
          <div className="flex-1 space-y-1">
            <input
              ref={(el) => { fileInputRefs.current[key] = el; }}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(key, e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRefs.current[key]?.click()}
              disabled={isUploading}
              className="btn-secondary flex items-center gap-1 text-xs"
            >
              <FiUpload size={12} />{isUploading ? 'Đang upload...' : value ? 'Đổi ảnh' : 'Upload ảnh'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, [key]: '' }))}
                className="block text-[10px] text-red-500 hover:underline"
              >
                Xoá ảnh
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-gray-500">
        Nội dung section &quot;Giới thiệu công ty&quot; trên trang Giới thiệu: 2 ảnh và phần chữ song ngữ.
        Để trống một trường thì trang sẽ dùng nội dung mặc định.
      </p>

      <div className="grid md:grid-cols-2 gap-4">
        {renderImageField('imageUrl', 'Ảnh doanh nghiệp', 'Ảnh cột trái, tỉ lệ 4:3.', 'w-48 h-36')}
        {renderImageField('image2Url', 'Ảnh nhà máy', 'Dải ảnh rộng bên dưới, tỉ lệ 21:9.', 'w-48 h-20')}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">Nhãn nhỏ (VI)</label>
          <input
            type="text"
            value={form.eyebrow.vi}
            onChange={(e) => setText('eyebrow', 'vi', e.target.value)}
            className="input-field"
            placeholder="VD: Về chúng tôi"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Eyebrow (EN)</label>
          <input
            type="text"
            value={form.eyebrow.en}
            onChange={(e) => setText('eyebrow', 'en', e.target.value)}
            className="input-field"
            placeholder="About us"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Tiêu đề (VI)</label>
          <input
            type="text"
            value={form.title.vi}
            onChange={(e) => setText('title', 'vi', e.target.value)}
            className="input-field"
            placeholder="VD: Công ty Tùng Việt"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Title (EN)</label>
          <input
            type="text"
            value={form.title.en}
            onChange={(e) => setText('title', 'en', e.target.value)}
            className="input-field"
            placeholder="Tung Viet Company"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-medium">Đoạn văn giới thiệu</label>
          <button type="button" onClick={addParagraph} className="btn-secondary flex items-center gap-1 text-xs">
            <FiPlus size={14} /> Thêm đoạn
          </button>
        </div>
        {form.paragraphs.length === 0 && (
          <p className="text-[11px] text-gray-500">Chưa có đoạn nào. Bấm &quot;Thêm đoạn&quot; để nhập nội dung.</p>
        )}
        {form.paragraphs.map((row, idx) => (
          <div key={idx} className="card p-3">
            <div className="flex items-start gap-2">
              <div className="flex-1 grid md:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-500 mb-0.5">Đoạn {idx + 1} (VI)</label>
                  <textarea
                    value={row.vi}
                    onChange={(e) => setParagraph(idx, 'vi', e.target.value)}
                    className="input-field text-xs"
                    rows={3}
                    placeholder="Nội dung tiếng Việt..."
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 mb-0.5">Paragraph {idx + 1} (EN)</label>
                  <textarea
                    value={row.en}
                    onChange={(e) => setParagraph(idx, 'en', e.target.value)}
                    className="input-field text-xs"
                    rows={3}
                    placeholder="English content..."
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeParagraph(idx)}
                className="p-2 text-red-500 hover:bg-red-50 rounded mt-4"
                title="Xoá đoạn"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-2 border-t">
        <button type="submit" disabled={saving || Boolean(uploadingKey)} className="btn-primary flex items-center gap-1 text-xs disabled:opacity-60">
          <FiSave size={14} />{saving ? 'Đang lưu...' : 'Lưu cấu hình'}
        </button>
      </div>
    </form>
  );
}

// ── Tab 3: Lĩnh vực hoạt động ─────────────────────────────────────────────────
const FIELD_ITEM_LABELS = ['Mục 1', 'Mục 2', 'Mục 3'];

const emptyFieldItem = () => ({
  title: { vi: '', en: '' },
  subtitle: { vi: '', en: '' },
  description: { vi: '', en: '' },
  imageUrl: '',
});

const initFieldsForm = (about) => {
  const fields = about?.fields || {};
  const items = (fields.items || []).slice(0, 3).map((item) => ({
    title: { vi: item?.title?.vi || '', en: item?.title?.en || '' },
    subtitle: { vi: item?.subtitle?.vi || '', en: item?.subtitle?.en || '' },
    description: { vi: item?.description?.vi || '', en: item?.description?.en || '' },
    imageUrl: item?.imageUrl || '',
  }));
  while (items.length < 3) items.push(emptyFieldItem());
  return {
    title: { vi: fields.title?.vi || '', en: fields.title?.en || '' },
    items,
  };
};

function FieldsTab({ about, onReload }) {
  const { addNotification } = useNotification();
  const [form, setForm] = useState(() => initFieldsForm(about));
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileInputRefs = useRef({});

  const setSectionTitle = (lang, value) =>
    setForm((p) => ({ ...p, title: { ...p.title, [lang]: value } }));

  const setItemText = (idx, key, lang, value) =>
    setForm((p) => ({
      ...p,
      items: p.items.map((item, i) =>
        i === idx ? { ...item, [key]: { ...(item[key] || {}), [lang]: value } } : item
      ),
    }));

  const setItemImage = (idx, url) =>
    setForm((p) => ({
      ...p,
      items: p.items.map((item, i) => (i === idx ? { ...item, imageUrl: url } : item)),
    }));

  const handleFileChange = async (idx, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addNotification('Chỉ chấp nhận file ảnh', 'error');
      return;
    }
    setUploadingIndex(idx);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        setItemImage(idx, url);
        addNotification('Upload ảnh thành công');
      }
    } catch (err) {
      addNotification(err.response?.data?.message || 'Upload ảnh thất bại', 'error');
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const items = form.items
        .map((item) => ({
          title: { vi: (item.title.vi || '').trim(), en: (item.title.en || '').trim() },
          subtitle: { vi: (item.subtitle.vi || '').trim(), en: (item.subtitle.en || '').trim() },
          description: {
            vi: (item.description.vi || '').trim(),
            en: (item.description.en || '').trim(),
          },
          imageUrl: item.imageUrl || '',
        }))
        .filter(
          (item) =>
            item.title.vi ||
            item.title.en ||
            item.description.vi ||
            item.description.en ||
            item.imageUrl
        );
      await adminApi.updateAbout({
        fields: {
          title: { vi: form.title.vi, en: form.title.en },
          items,
        },
      });
      addNotification('Lưu lĩnh vực hoạt động thành công');
      await onReload();
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-gray-500">
        Section &quot;Lĩnh vực hoạt động&quot;: tối đa 3 mục, mỗi mục gồm ảnh tròn, tiêu đề, nhãn phụ và mô tả
        hiển thị khi chọn mục. Để trống một trường thì trang sẽ dùng nội dung mặc định.
      </p>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">Tiêu đề section (VI)</label>
          <input
            type="text"
            value={form.title.vi}
            onChange={(e) => setSectionTitle('vi', e.target.value)}
            className="input-field"
            placeholder="VD: Lĩnh vực hoạt động"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Section title (EN)</label>
          <input
            type="text"
            value={form.title.en}
            onChange={(e) => setSectionTitle('en', e.target.value)}
            className="input-field"
            placeholder="Field of activity"
          />
        </div>
      </div>

      {form.items.map((item, idx) => (
        <div key={idx} className="card p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-700">{FIELD_ITEM_LABELS[idx] || `Mục ${idx + 1}`}</p>
            {item.imageUrl && (
              <button
                type="button"
                onClick={() => setItemImage(idx, '')}
                className="text-[10px] text-red-500 hover:underline"
              >
                Xoá ảnh
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="w-20 h-20 shrink-0 rounded-full border bg-gray-50 overflow-hidden flex items-center justify-center">
              {item.imageUrl ? (
                <img src={toImageUrl(item.imageUrl)} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] text-gray-400">Chưa có ảnh</span>
              )}
            </div>
            <div>
              <input
                ref={(el) => { fileInputRefs.current[idx] = el; }}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(idx, e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRefs.current[idx]?.click()}
                disabled={uploadingIndex === idx}
                className="btn-secondary flex items-center gap-1 text-xs"
              >
                <FiUpload size={12} />
                {uploadingIndex === idx ? 'Đang upload...' : item.imageUrl ? 'Đổi ảnh' : 'Upload ảnh'}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-gray-500 mb-0.5">Tiêu đề (VI)</label>
              <input
                type="text"
                value={item.title.vi}
                onChange={(e) => setItemText(idx, 'title', 'vi', e.target.value)}
                className="input-field text-xs"
                placeholder="VD: Sản xuất"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-0.5">Title (EN)</label>
              <input
                type="text"
                value={item.title.en}
                onChange={(e) => setItemText(idx, 'title', 'en', e.target.value)}
                className="input-field text-xs"
                placeholder="Manufacturing"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-0.5">Nhãn phụ (VI)</label>
              <input
                type="text"
                value={item.subtitle.vi}
                onChange={(e) => setItemText(idx, 'subtitle', 'vi', e.target.value)}
                className="input-field text-xs"
                placeholder="Có thể để trống"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-0.5">Subtitle (EN)</label>
              <input
                type="text"
                value={item.subtitle.en}
                onChange={(e) => setItemText(idx, 'subtitle', 'en', e.target.value)}
                className="input-field text-xs"
                placeholder="Manufacturing"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-0.5">Mô tả (VI)</label>
              <textarea
                value={item.description.vi}
                onChange={(e) => setItemText(idx, 'description', 'vi', e.target.value)}
                className="input-field text-xs"
                rows={2}
                placeholder="Mô tả hiển thị khi chọn mục này..."
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-0.5">Description (EN)</label>
              <textarea
                value={item.description.en}
                onChange={(e) => setItemText(idx, 'description', 'en', e.target.value)}
                className="input-field text-xs"
                rows={2}
                placeholder="Description shown when this item is selected..."
              />
            </div>
          </div>
        </div>
      ))}

      <div className="flex justify-end pt-2 border-t">
        <button type="submit" disabled={saving || uploadingIndex !== null} className="btn-primary flex items-center gap-1 text-xs disabled:opacity-60">
          <FiSave size={14} />{saving ? 'Đang lưu...' : 'Lưu lĩnh vực'}
        </button>
      </div>
    </form>
  );
}

// ── Tab 5: Ảnh tư liệu lịch sử ────────────────────────────────────────────────
// Danh sách mốc cố định (khớp với client/src/data/aboutCompany.js).
// Admin chỉ được thay ảnh, không sửa năm/tiêu đề/mô tả.
const HISTORY_MILESTONES = [
  { year: '2011', title: 'Thành lập' },
  { year: '2013', title: 'Mở rộng' },
  { year: '2016', title: 'Đổi mới' },
  { year: '2020', title: 'Vươn ra quốc tế' },
  { year: '2021', title: 'Tăng công suất' },
  { year: '2025', title: 'Phát triển' },
];

const toImageUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url}`;
};

function HistoryImagesTab({ history, onReload }) {
  const { addNotification } = useNotification();
  const [images, setImages] = useState(() => {
    const map = {};
    (history || []).forEach((h) => {
      if (h?.year && h?.imageUrl) map[h.year] = h.imageUrl;
    });
    return map;
  });
  const [uploadingYear, setUploadingYear] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileInputRefs = useRef({});

  const handleFileChange = async (year, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addNotification('Chỉ chấp nhận file ảnh', 'error');
      return;
    }
    setUploadingYear(year);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        setImages((prev) => ({ ...prev, [year]: url }));
        addNotification(`Upload ảnh mốc ${year} thành công`);
      }
    } catch (err) {
      addNotification(err.response?.data?.message || 'Upload ảnh thất bại', 'error');
    } finally {
      setUploadingYear(null);
    }
  };

  const handleClear = (year) => {
    setImages((prev) => {
      const next = { ...prev };
      delete next[year];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = HISTORY_MILESTONES.map((m) => ({
        year: m.year,
        imageUrl: images[m.year] || '',
      }));
      await adminApi.updateAboutHistory(payload);
      addNotification('Lưu ảnh tư liệu thành công');
      await onReload();
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu ảnh tư liệu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-xs text-gray-500">
        Ảnh tư liệu cho timeline &quot;Lịch sử hình thành&quot; trên trang Giới thiệu. Các mốc thời gian là cố định —
        chỉ có thể thay ảnh. Chưa có ảnh thì trang sẽ hiển thị ô &quot;Ảnh tư liệu&quot;.
      </p>

      <div className="space-y-2">
        {HISTORY_MILESTONES.map((milestone) => {
          const { year, title } = milestone;
          const imageUrl = images[year] || '';
          const isUploading = uploadingYear === year;
          return (
            <div key={year} className="card flex items-center gap-3 p-3">
              <div className="w-20 shrink-0">
                <p className="text-base font-bold text-primary leading-none">{year}</p>
                <p className="mt-1 text-[11px] font-medium text-gray-500 leading-snug">{title}</p>
              </div>

              <div className="w-40 h-20 shrink-0 rounded border bg-gray-50 overflow-hidden flex items-center justify-center">
                {imageUrl ? (
                  <img src={toImageUrl(imageUrl)} alt={`Ảnh tư liệu ${year}`} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] text-gray-400">Chưa có ảnh</span>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <input
                  ref={(el) => { fileInputRefs.current[year] = el; }}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(year, e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRefs.current[year]?.click()}
                  disabled={isUploading}
                  className="btn-secondary flex items-center gap-1 text-xs"
                >
                  <FiUpload size={12} />
                  {isUploading ? 'Đang upload...' : imageUrl ? 'Đổi ảnh' : 'Upload ảnh'}
                </button>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => handleClear(year)}
                    className="block text-[10px] text-red-500 hover:underline"
                  >
                    Xoá ảnh
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2 border-t">
        <button type="submit" disabled={saving || Boolean(uploadingYear)} className="btn-primary flex items-center gap-1 text-xs disabled:opacity-60">
          <FiSave size={14} />{saving ? 'Đang lưu...' : 'Lưu ảnh tư liệu'}
        </button>
      </div>
    </form>
  );
}

// ── Main About Settings Page ───────────────────────────────────────────────────
export default function AboutSettings() {
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('slides');
  const [data, setData] = useState(null);

  const tabs = [
    { key: 'slides', label: 'Ảnh Hero' },
    { key: 'company', label: 'Cấu hình giới thiệu' },
    { key: 'fields', label: 'Lĩnh vực hoạt động' },
    { key: 'history', label: 'Ảnh lịch sử' },
  ];

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSiteConfig();
      setData(res.data.data);
    } catch (err) {
      addNotification('Không tải được cấu hình', 'error');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); /* eslint-disable-next-line */ }, []);

  const aboutSlides = (data?.aboutSlides || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <>
      <HeaderWithBreadcrumb title="Cài đặt trang Giới thiệu" backTo="/settings" backLabel="Cài đặt" />
      <div className="p-4 pt-3">
        {/* Tab bar */}
        <div className="flex items-center gap-1 mb-4 border-b">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" /></div>
        ) : (
          <>
            {activeTab === 'slides' && (
              <AboutSlidesTab slides={aboutSlides} onReload={loadData} />
            )}
            {activeTab === 'company' && (
              <CompanyIntroTab about={data?.about} onReload={loadData} />
            )}
            {activeTab === 'fields' && (
              <FieldsTab about={data?.about} onReload={loadData} />
            )}
            {activeTab === 'history' && (
              <HistoryImagesTab history={data?.aboutHistory || []} onReload={loadData} />
            )}
          </>
        )}
      </div>
    </>
  );
}
