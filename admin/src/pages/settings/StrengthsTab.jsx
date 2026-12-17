import { useRef, useState } from 'react';
import { FiSave, FiTrash2, FiPlus, FiVideo, FiFilm, FiLink } from 'react-icons/fi';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

const YOUTUBE_PATTERNS = [
  /(?:youtube\.com\/watch\?v=)([\w-]{11})/i,
  /(?:youtu\.be\/)([\w-]{11})/i,
  /(?:youtube\.com\/shorts\/)([\w-]{11})/i,
  /(?:youtube\.com\/embed\/)([\w-]{11})/i,
];

const isYoutubeUrl = (url) => {
  const value = String(url || '').trim();
  if (!value) return false;
  return YOUTUBE_PATTERNS.some((re) => re.test(value));
};

const parseYoutubeId = (url) => {
  const value = String(url || '').trim();
  if (!value) return null;
  for (const re of YOUTUBE_PATTERNS) {
    const match = value.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
};

const emptyItem = () => ({
  title: { vi: '', en: '' },
  description: { vi: '', en: '' },
  order: 0,
  active: true,
});

const emptyStrengths = () => ({
  title: { vi: '', en: '' },
  heading: { vi: '', en: '' },
  videoUrl: '',
  videoKind: 'youtube',
  items: [],
});

const Card = ({ title, icon, children, action }) => (
  <div className="card space-y-3">
    <div className="flex items-center justify-between border-b pb-2">
      <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        {title}
      </h3>
      {action}
    </div>
    {children}
  </div>
);

const LocaleField = ({ value, onChange, placeholder, textarea = false }) => {
  const inputCls = 'input-field text-xs';
  return (
    <div className="grid grid-cols-2 gap-2">
      {textarea ? (
        <>
          <textarea
            value={value?.vi || ''}
            onChange={(e) => onChange({ ...value, vi: e.target.value })}
            placeholder="Tiếng Việt"
            rows={2}
            className={inputCls}
          />
          <textarea
            value={value?.en || ''}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            placeholder="English"
            rows={2}
            className={inputCls}
          />
        </>
      ) : (
        <>
          <input
            type="text"
            value={value?.vi || ''}
            onChange={(e) => onChange({ ...value, vi: e.target.value })}
            placeholder={placeholder || 'Tiếng Việt'}
            className={inputCls}
          />
          <input
            type="text"
            value={value?.en || ''}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            placeholder={placeholder || 'English'}
            className={inputCls}
          />
        </>
      )}
    </div>
  );
};

/**
 * StrengthsTab - cấu hình section "Our Strengths" trên trang chủ:
 * video (YouTube hoặc file upload) + danh sách điểm mạnh (thêm/xoá/sắp xếp).
 */
const StrengthsTab = ({ initial, onSave }) => {
  const [form, setForm] = useState({ ...emptyStrengths(), ...(initial || {}) });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const { addNotification } = useNotification();

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const items = Array.isArray(form.items) ? form.items : [];

  const updateItem = (idx, patch) => {
    setForm((prev) => {
      const next = [...(prev.items || [])];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setForm((prev) => {
      const next = [...(prev.items || [])];
      next.push({ ...emptyItem(), order: next.length });
      return { ...prev, items: next.map((it, i) => ({ ...it, order: i })) };
    });
  };

  const removeItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      items: (prev.items || [])
        .filter((_, i) => i !== idx)
        .map((it, i) => ({ ...it, order: i })),
    }));
  };

  const moveItem = (idx, dir) => {
    setForm((prev) => {
      const next = [...(prev.items || [])];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, items: next.map((it, i) => ({ ...it, order: i })) };
    });
  };

  const setVideoKind = (kind) => {
    // Đổi nguồn video thì xoá URL cũ để tránh lưu nhầm loại.
    set({ videoKind: kind, videoUrl: '' });
  };

  const handleUpload = async (file) => {
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      addNotification('Video quá lớn (tối đa 100MB)', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await adminApi.uploadVideo(file);
      const url = res?.data?.data?.url;
      if (url) {
        set({ videoUrl: url, videoKind: 'upload' });
        addNotification('Upload video thành công');
      }
    } catch (err) {
      addNotification(err?.response?.data?.message || 'Upload video thất bại', 'error');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (form.videoKind !== 'upload' && form.videoUrl && !isYoutubeUrl(form.videoUrl)) {
      addNotification(
        'Link video chưa đúng định dạng YouTube (watch, youtu.be, shorts, embed)',
        'error'
      );
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title || { vi: '', en: '' },
        heading: form.heading || { vi: '', en: '' },
        videoUrl: form.videoUrl || '',
        videoKind: form.videoKind === 'upload' ? 'upload' : 'youtube',
        items: items.map((it, idx) => ({
          title: it.title || { vi: '', en: '' },
          description: it.description || { vi: '', en: '' },
          order: idx,
          active: it.active !== false,
        })),
      };
      const res = await adminApi.updateStrengths(payload);
      const saved = res?.data?.data || payload;
      setForm({ ...emptyStrengths(), ...saved });
      onSave?.(saved);
      addNotification('Lưu Our Strengths thành công');
    } catch (err) {
      addNotification(err?.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="Our Strengths (video + text)"
      icon={<FiVideo size={16} />}
      action={
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="btn-primary text-xs flex items-center gap-1"
        >
          <FiSave size={12} />
          {saving ? 'Đang lưu...' : 'Lưu'}
        </button>
      }
    >
      <p className="text-[10px] text-gray-500">
        Section hiển thị ngay dưới hero trang chủ: bên trái là video (bấm mở modal),
        bên phải là heading + danh sách điểm mạnh. Để trống video và danh sách nếu
        không muốn hiển thị section.
      </p>

      <div className="space-y-3 mt-3">
        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Tiêu đề section
          </label>
          <LocaleField value={form.title} onChange={(v) => set({ title: v })} />
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Heading trên danh sách
          </label>
          <LocaleField value={form.heading} onChange={(v) => set({ heading: v })} />
        </div>

        {/* Video source */}
        <div className="border border-gray-200 rounded p-3 bg-gray-50/40 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-gray-700">
              Video
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setVideoKind('youtube')}
                className={`px-2 py-1 rounded text-[10px] font-medium flex items-center gap-1 border ${
                  form.videoKind !== 'upload'
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-600 border-gray-200'
                }`}
              >
                <FiLink size={10} /> YouTube
              </button>
              <button
                type="button"
                onClick={() => setVideoKind('upload')}
                className={`px-2 py-1 rounded text-[10px] font-medium flex items-center gap-1 border ${
                  form.videoKind === 'upload'
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-600 border-gray-200'
                }`}
              >
                <FiFilm size={10} /> Upload file
              </button>
            </div>
          </div>

          {form.videoKind === 'upload' ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <label
                  className={`btn-secondary text-[10px] flex items-center gap-1 ${
                    uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f);
                      e.target.value = '';
                    }}
                  />
                  <FiFilm size={11} />
                  {uploading ? 'Đang tải...' : 'Chọn video'}
                </label>
                {form.videoUrl && (
                  <button
                    type="button"
                    onClick={() => set({ videoUrl: '' })}
                    className="text-[10px] text-red-600 hover:underline"
                  >
                    Xoá video
                  </button>
                )}
              </div>
              {form.videoUrl && (
                <p className="text-[10px] text-gray-500 break-all">{form.videoUrl}</p>
              )}
              <p className="text-[10px] text-gray-400">
                Hỗ trợ MP4 / WebM / MOV, tối đa 100MB. Nên nén MP4 (H.264, 1080p)
                trước khi upload để trang tải nhanh.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <input
                type="url"
                value={form.videoUrl}
                onChange={(e) => set({ videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-field text-xs w-full"
              />
              {form.videoUrl && !isYoutubeUrl(form.videoUrl) && (
                <p className="text-[10px] text-amber-600">
                  Link chưa đúng định dạng YouTube (watch, youtu.be, shorts, embed).
                </p>
              )}
            </div>
          )}
        </div>

        {/* Preview video */}
        {form.videoUrl && (
          <div className="border border-gray-200 rounded p-3 bg-gray-50/40 space-y-2">
            <span className="text-[11px] font-semibold text-gray-700">Xem trước video</span>
            <div className="aspect-video w-full overflow-hidden rounded bg-black">
              {form.videoKind === 'upload' ? (
                // eslint-disable-next-line jsx-a11y/media-has-caption
                <video
                  key={form.videoUrl}
                  src={form.videoUrl}
                  controls
                  preload="metadata"
                  className="h-full w-full"
                />
              ) : parseYoutubeId(form.videoUrl) ? (
                <iframe
                  key={form.videoUrl}
                  src={`https://www.youtube-nocookie.com/embed/${parseYoutubeId(form.videoUrl)}`}
                  title="Xem trước video YouTube"
                  className="h-full w-full"
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-white/70">
                  Link YouTube chưa hợp lệ để xem trước.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="border-t pt-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-gray-700">
            Danh sách điểm mạnh
          </span>
          <button
            type="button"
            onClick={addItem}
            className="btn-secondary text-[10px] flex items-center gap-1"
          >
            <FiPlus size={11} /> Thêm hàng
          </button>
        </div>

        {items.length === 0 ? (
          <div className="text-xs text-gray-400 italic py-4 text-center border border-dashed rounded">
            Chưa có mục nào.
          </div>
        ) : (
          <div className="overflow-x-auto rounded border border-gray-200">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 text-left text-[10px] uppercase tracking-wide text-gray-500">
                  <th className="w-8 px-2 py-2 font-semibold">#</th>
                  <th className="px-2 py-2 font-semibold">Tiêu đề (VI)</th>
                  <th className="px-2 py-2 font-semibold">Tiêu đề (EN)</th>
                  <th className="px-2 py-2 font-semibold">Mô tả (VI)</th>
                  <th className="px-2 py-2 font-semibold">Mô tả (EN)</th>
                  <th className="w-14 px-2 py-2 text-center font-semibold">Hiển thị</th>
                  <th className="w-20 px-2 py-2 text-center font-semibold">Thứ tự</th>
                  <th className="w-14 px-2 py-2 text-center font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr
                    key={`strength-${idx}`}
                    className="border-t border-gray-100 align-top odd:bg-white even:bg-gray-50/40"
                  >
                    <td className="px-2 py-2 font-semibold text-gray-500">{idx + 1}</td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={item.title?.vi || ''}
                        onChange={(e) =>
                          updateItem(idx, { title: { ...item.title, vi: e.target.value } })
                        }
                        placeholder="Tiếng Việt"
                        className="input-field text-xs w-full min-w-[140px]"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={item.title?.en || ''}
                        onChange={(e) =>
                          updateItem(idx, { title: { ...item.title, en: e.target.value } })
                        }
                        placeholder="English"
                        className="input-field text-xs w-full min-w-[140px]"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <textarea
                        value={item.description?.vi || ''}
                        onChange={(e) =>
                          updateItem(idx, {
                            description: { ...item.description, vi: e.target.value },
                          })
                        }
                        placeholder="Tiếng Việt"
                        rows={2}
                        className="input-field text-xs w-full min-w-[160px]"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <textarea
                        value={item.description?.en || ''}
                        onChange={(e) =>
                          updateItem(idx, {
                            description: { ...item.description, en: e.target.value },
                          })
                        }
                        placeholder="English"
                        rows={2}
                        className="input-field text-xs w-full min-w-[160px]"
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={item.active !== false}
                        onChange={(e) => updateItem(idx, { active: e.target.checked })}
                        className="rounded w-3.5 h-3.5"
                        title="Hiển thị"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40"
                          title="Lên"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === items.length - 1}
                          className="p-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40"
                          title="Xuống"
                        >
                          ↓
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="p-1 rounded bg-red-50 text-red-600 hover:bg-red-100"
                        title="Xóa hàng"
                      >
                        <FiTrash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
};

export default StrengthsTab;
