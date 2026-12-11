import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FiSave,
  FiTrash2,
  FiPlus,
  FiArrowLeft,
  FiAward,
  FiLayout,
  FiX,
  FiMove,
  FiVideo,
} from 'react-icons/fi';
import HeaderWithBreadcrumb from './HeaderWithBreadcrumb';
import SEO from '../../components/SEO';
import adminApi from '../../api/adminApi';
import StrengthsTab from './StrengthsTab';
import { useNotification } from '../../context/NotificationContext';
import { Link } from 'react-router-dom';

const SECTION_KEYS = [
  { key: 'hero', label: 'Hero slider', defaultLimit: 0 },
  { key: 'strengths', label: 'Our Strengths (video + text)', defaultLimit: 0 },
  { key: 'whyUs', label: 'Số liệu nổi bật', defaultLimit: 0 },
  { key: 'process', label: 'Quy trình', defaultLimit: 0 },
  { key: 'featuredProducts', label: 'Sản phẩm nổi bật', defaultLimit: 50 },
  { key: 'newProducts', label: 'Sản phẩm mới', defaultLimit: 4 },
  { key: 'popularProducts', label: 'Sản phẩm xem nhiều', defaultLimit: 4 },
  { key: 'markets', label: 'Thị trường', defaultLimit: 6 },
  { key: 'widelyUsed', label: 'Widely used in', defaultLimit: 0 },
  { key: 'whyChoose', label: 'Why choose Tung Viet', defaultLimit: 0 },
  { key: 'career', label: 'Career at Tung Viet', defaultLimit: 3 },
  { key: 'industries', label: 'Ngành hàng', defaultLimit: 0 },
  { key: 'fastFacts', label: 'Số liệu nổi bật', defaultLimit: 0 },
  { key: 'coreValues', label: 'Giá trị cốt lõi', defaultLimit: 0 },
  { key: 'certificates', label: 'Chứng nhận', defaultLimit: 0 },
  { key: 'testimonials', label: 'Đối tác toàn cầu', defaultLimit: 0 },
  { key: 'blog', label: 'Tin tức', defaultLimit: 3 },
  { key: 'partners', label: 'Logo đối tác & khách hàng', defaultLimit: 0 },
  { key: 'members', label: 'Ban lãnh đạo', defaultLimit: 4 },
  { key: 'quoteSection', label: 'Yêu cầu báo giá', defaultLimit: 0 },
  { key: 'locations', label: 'Văn phòng', defaultLimit: 3 },
  { key: 'ecovadis', label: 'EcoVadis', defaultLimit: 0 },
];

const defaultSections = () =>
  SECTION_KEYS.map((s, idx) => ({
    key: s.key,
    enabled: true,
    order: idx,
    title: { vi: '', en: '' },
    subtitle: { vi: '', en: '' },
    limit: s.defaultLimit,
  }));

const emptyCertificate = () => ({
  name: { vi: '', en: '' },
  description: { vi: '', en: '' },
  imageUrl: '',
  externalUrl: '',
  order: 0,
  active: true,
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

const LocaleField = ({ value, onChange, placeholder, multiline = false }) => {
  const inputCls = 'input-field text-xs';
  return (
    <div className="grid grid-cols-2 gap-2">
      <input
        type="text"
        value={value?.vi || ''}
        onChange={(e) => onChange({ ...value, vi: e.target.value })}
        placeholder="Tiếng Việt"
        className={inputCls}
      />
      <input
        type="text"
        value={value?.en || ''}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder="English"
        className={inputCls}
      />
    </div>
  );
};

const CertificatesTab = ({ initial, onSave }) => {
  const [items, setItems] = useState(initial || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { addNotification } = useNotification();

  const add = () => {
    setItems((prev) => [...prev, { ...emptyCertificate(), order: prev.length }]);
  };
  const update = (idx, item) => {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  };
  const remove = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };
  const move = (idx, dir) => {
    setItems((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next.map((it, i) => ({ ...it, order: i }));
    });
  };

  const handleUpload = async (file, idx) => {
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        update(idx, { ...items[idx], imageUrl: url });
        addNotification('Upload logo chứng nhận thành công');
      }
    } catch (err) {
      addNotification('Upload thất bại', 'error');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const sanitized = items.map((it, idx) => ({
        ...it,
        order: idx,
      }));
      const res = await adminApi.updateCertificates(sanitized);
      addNotification('Lưu chứng nhận thành công');
      onSave(res?.data?.data || sanitized);
    } catch (err) {
      addNotification('Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="Chứng nhận"
      icon={<FiAward size={16} />}
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={add}
            className="btn-secondary text-xs flex items-center gap-1"
          >
            <FiPlus size={12} />
            Thêm
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="btn-primary text-xs flex items-center gap-1"
          >
            <FiSave size={12} />
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      }
    >
      <p className="text-[10px] text-gray-500">
        Logo chứng nhận hiển thị trên trang chủ (carousel) và trang About. Tối đa 12 chứng nhận.
      </p>
      <div className="space-y-2">
        {items.length === 0 && (
          <div className="text-xs text-gray-400 italic py-4 text-center border border-dashed rounded">
            Chưa có chứng nhận nào.
          </div>
        )}
        {items.map((item, idx) => (
          <div
            key={`cert-${idx}`}
            className="border border-gray-200 rounded p-3 bg-gray-50/40 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-gray-700">
                #{idx + 1}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40"
                  title="Lên"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  className="p-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40"
                  title="Xuống"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="p-1 rounded bg-red-50 text-red-600 hover:bg-red-100"
                  title="Xóa"
                >
                  <FiTrash2 size={12} />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                Tên (VI / EN)
              </label>
              <LocaleField
                value={item.name}
                onChange={(v) => update(idx, { ...item, name: v })}
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                Mô tả (VI / EN)
              </label>
              <LocaleField
                value={item.description}
                onChange={(v) => update(idx, { ...item, description: v })}
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                Logo / Hình ảnh
              </label>
              <div className="flex items-center gap-2">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="w-10 h-10 rounded object-cover border"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded bg-gray-100 text-gray-400 flex items-center justify-center">
                    <FiAward size={14} />
                  </div>
                )}
                <label className="btn-secondary text-[10px] flex items-center gap-1 cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, idx);
                      e.target.value = '';
                    }}
                  />
                </label>
                <input
                  type="url"
                  value={item.imageUrl}
                  onChange={(e) => update(idx, { ...item, imageUrl: e.target.value })}
                  placeholder="Hoặc URL"
                  className="input-field text-[10px] flex-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 items-center">
              <input
                type="url"
                value={item.externalUrl}
                onChange={(e) =>
                  update(idx, { ...item, externalUrl: e.target.value })
                }
                placeholder="Link tham chiếu (tùy chọn)"
                className="input-field text-[10px]"
              />
              <label className="flex items-center gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={item.active !== false}
                  onChange={(e) =>
                    update(idx, { ...item, active: e.target.checked })
                  }
                  className="rounded w-3 h-3"
                />
                <span className="text-[10px] font-medium">Hiển thị</span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

const emptyEcovadis = () => ({
  eyebrow: { vi: '', en: '' },
  title: { vi: '', en: '' },
  subtitle: { vi: '', en: '' },
  imageUrl: '',
  badgeLabel: '',
  link1Label: { vi: '', en: '' },
  link1Href: '',
  link2Label: { vi: '', en: '' },
  link2Href: '',
  active: true,
});

/**
 * EcovadisTab - cấu hình band EcoVadis hiển thị trên trang chủ.
 * Không có nội dung nào được hardcode: Admin nhập gì thì trang chủ hiển thị nấy.
 */
const EcovadisTab = ({ initial, onSave }) => {
  const [form, setForm] = useState({ ...emptyEcovadis(), ...(initial || {}) });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const { addNotification } = useNotification();

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        set({ imageUrl: url });
        addNotification('Upload huy hiệu EcoVadis thành công');
      }
    } catch (err) {
      addNotification('Upload thất bại', 'error');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await adminApi.updateEcovadis(form);
      const saved = res?.data?.data || form;
      setForm({ ...emptyEcovadis(), ...saved });
      onSave?.(saved);
      addNotification('Lưu nội dung EcoVadis thành công');
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="EcoVadis"
      icon={<FiAward size={16} />}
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
        Band giải thưởng EcoVadis trên trang chủ. Để trống toàn bộ nếu không muốn
        hiển thị — section sẽ tự ẩn.
      </p>

      <div className="space-y-3 mt-3">
        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Eyebrow
          </label>
          <LocaleField
            value={form.eyebrow}
            onChange={(v) => set({ eyebrow: v })}
          />
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Tiêu đề
          </label>
          <LocaleField value={form.title} onChange={(v) => set({ title: v })} />
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Mô tả
          </label>
          <textarea
            value={form.subtitle?.vi || ''}
            onChange={(e) =>
              set({ subtitle: { ...form.subtitle, vi: e.target.value } })
            }
            rows={3}
            className="input-field text-xs w-full"
          />
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Huy hiệu (ảnh)
          </label>
          <div className="flex items-center gap-2">
            {form.imageUrl ? (
              <img
                src={form.imageUrl}
                alt=""
                className="w-12 h-12 rounded-full object-cover border"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                <FiAward size={16} />
              </div>
            )}
            <label className="btn-secondary text-[10px] flex items-center gap-1 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                  e.target.value = '';
                }}
              />
              {uploading ? 'Đang tải...' : 'Chọn ảnh'}
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => set({ imageUrl: e.target.value })}
              placeholder="Hoặc URL"
              className="input-field text-[10px] flex-1"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Nhãn huy hiệu (alt text)
          </label>
          <input
            type="text"
            value={form.badgeLabel}
            onChange={(e) => set({ badgeLabel: e.target.value })}
            placeholder="VD: EcoVadis Platinum"
            className="input-field text-xs w-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-[10px] font-medium text-gray-700">
              Nút 1
            </label>
            <LocaleField
              value={form.link1Label}
              onChange={(v) => set({ link1Label: v })}
            />
            <input
              type="text"
              value={form.link1Href}
              onChange={(e) => set({ link1Href: e.target.value })}
              placeholder="href, VD: /markets"
              className="input-field text-[10px] w-full"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-medium text-gray-700">
              Nút 2
            </label>
            <LocaleField
              value={form.link2Label}
              onChange={(v) => set({ link2Label: v })}
            />
            <input
              type="text"
              value={form.link2Href}
              onChange={(e) => set({ link2Href: e.target.value })}
              placeholder="href, VD: /news"
              className="input-field text-[10px] w-full"
            />
          </div>
        </div>

        <label className="flex items-center gap-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.active !== false}
            onChange={(e) => set({ active: e.target.checked })}
            className="rounded w-3 h-3"
          />
          <span className="text-[10px] font-medium">Hiển thị</span>
        </label>
      </div>
    </Card>
  );
};


const emptyCareer = () => ({
  imageUrl: '',
  heading: { vi: '', en: '' },
  subtitle: { vi: '', en: '' },
  ctaLabel: { vi: '', en: '' },
  ctaHref: '/career',
  active: true,
});

/**
 * CareerTab - cấu hình section "Career at Tung Viet" trên trang chủ:
 * ảnh đội ngũ/văn phòng, heading, phụ đề, nhãn nút và link nút.
 * Danh sách vị trí tuyển dụng hiển thị lấy động từ "Tin tuyển dụng".
 */
const CareerTab = ({ initial, onSave }) => {
  const [form, setForm] = useState({ ...emptyCareer(), ...(initial || {}) });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { addNotification } = useNotification();

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url || res?.data?.url;
      if (url) {
        set({ imageUrl: url });
        addNotification('Upload ảnh thành công');
      } else {
        addNotification('Upload thất bại', 'error');
      }
    } catch {
      addNotification('Upload thất bại', 'error');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await adminApi.updateCareer(form);
      const saved = res?.data?.data || form;
      setForm({ ...emptyCareer(), ...saved });
      onSave?.(saved);
      addNotification('Lưu nội dung Career thành công');
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="Career at Tung Viet"
      icon={<FiLayout size={16} />}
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
        Section tuyển dụng trên trang chủ (ảnh đội ngũ + heading + nút). Danh sách
        vị trí hiển thị động từ mục <strong>Tuyển dụng &gt; Tin tuyển dụng</strong> — ưu tiên tin nổi bật.
      </p>

      <div className="space-y-3 mt-3">
        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Ảnh đội ngũ / văn phòng
          </label>
          <div className="flex items-center gap-2">
            {form.imageUrl ? (
              <img
                src={form.imageUrl}
                alt=""
                className="w-16 h-12 rounded object-cover border"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-16 h-12 rounded bg-gray-100 text-gray-400 flex items-center justify-center">
                <FiLayout size={16} />
              </div>
            )}
            <label className="btn-secondary text-[10px] flex items-center gap-1 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                  e.target.value = '';
                }}
              />
              {uploading ? 'Đang tải...' : 'Chọn ảnh'}
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => set({ imageUrl: e.target.value })}
              placeholder="Hoặc URL"
              className="input-field text-[10px] flex-1"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Heading (VI / EN)
          </label>
          <LocaleField value={form.heading} onChange={(v) => set({ heading: v })} />
        </div>

        <div>
          <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
            Phụ đề (VI / EN)
          </label>
          <LocaleField value={form.subtitle} onChange={(v) => set({ subtitle: v })} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
              Nhãn nút (VI / EN)
            </label>
            <LocaleField value={form.ctaLabel} onChange={(v) => set({ ctaLabel: v })} />
          </div>
          <div>
            <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
              Link nút
            </label>
            <input
              type="text"
              value={form.ctaHref}
              onChange={(e) => set({ ctaHref: e.target.value })}
              placeholder="/career"
              className="input-field text-xs w-full"
            />
          </div>
        </div>

        <label className="flex items-center gap-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.active !== false}
            onChange={(e) => set({ active: e.target.checked })}
            className="rounded w-3 h-3"
          />
          <span className="text-[10px] font-medium">Hiển thị section</span>
        </label>
      </div>
    </Card>
  );
};

const HomeSectionsTab = ({ initial, onSave }) => {
  const [items, setItems] = useState(() => {
    const source = Array.isArray(initial) ? initial : [];
    // Dựng danh sách theo đúng SECTION_KEYS để các section mới (vd: strengths)
    // luôn xuất hiện kể cả khi cấu hình cũ trong DB chưa có key đó.
    return SECTION_KEYS.map((def, idx) => {
      const existing = source.find((s) => s && s.key === def.key);
      return existing
        ? { ...existing }
        : {
            key: def.key,
            enabled: true,
            order: idx,
            title: { vi: '', en: '' },
            subtitle: { vi: '', en: '' },
            limit: def.defaultLimit,
          };
    });
  });
  const [saving, setSaving] = useState(false);
  const { addNotification } = useNotification();

  const update = (idx, patch) => {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], ...patch };
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const sanitized = items
        .filter((s) => s.key)
        .map((s, idx) => ({ ...s, order: idx }));
      const res = await adminApi.updateHomeSections(sanitized);
      addNotification('Lưu cấu hình thành công');
      onSave(res?.data?.data || sanitized);
    } catch (err) {
      addNotification('Lưu thất bại', 'error');
    } finally {
      setSaving(false);
    }
  };

  const labelOf = (key) =>
    SECTION_KEYS.find((s) => s.key === key)?.label || key;

  return (
    <Card
      title="Bật / tắt section trang chủ"
      icon={<FiLayout size={16} />}
      action={
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="btn-primary text-xs flex items-center gap-1"
        >
          <FiSave size={12} />
          {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
        </button>
      }
    >
      <p className="text-[10px] text-gray-500">
        Cho phép ẩn/hiện từng section trên trang chủ và ghi đè tiêu đề, phụ đề, số lượng item. Số lượng = 0 nghĩa là dùng mặc định.
      </p>
      <div className="space-y-2">
        {items
          .slice()
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((item) => {
            const idx = items.findIndex((it) => it.key === item.key);
            return (
              <div
                key={item.key}
                className="border border-gray-200 rounded p-3 bg-white space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FiMove className="text-gray-400" size={12} />
                    <span className="text-xs font-semibold text-gray-700">
                      {labelOf(item.key)}
                    </span>
                    <code className="text-[10px] text-gray-400">{item.key}</code>
                  </div>
                  <label className="flex items-center gap-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={item.enabled !== false}
                      onChange={(e) =>
                        update(idx, { enabled: e.target.checked })
                      }
                      className="rounded w-3 h-3"
                    />
                    <span className="text-[10px] font-medium">
                      {item.enabled !== false ? 'Bật' : 'Tắt'}
                    </span>
                  </label>
                </div>
                {item.key === 'strengths' ? (
                  <p className="text-[10px] text-gray-500 italic">
                    Tiêu đề và nội dung của section này được chỉnh ở tab "Our Strengths".
                  </p>
                ) : (
                  <>
                    <div className="grid md:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                          Tiêu đề (VI / EN)
                        </label>
                        <LocaleField
                          value={item.title}
                          onChange={(v) => update(idx, { title: v })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                          Phụ đề (VI / EN)
                        </label>
                        <LocaleField
                          value={item.subtitle}
                          onChange={(v) => update(idx, { subtitle: v })}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div>
                        <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                          Giới hạn hiển thị
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={item.limit ?? 0}
                          onChange={(e) =>
                            update(idx, {
                              limit: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="input-field w-20 text-xs"
                        />
                      </div>
                      <div className="text-[10px] text-gray-400 italic mt-4">
                        0 = dùng mặc định của section
                      </div>
                    </div>
                  </>
                )}
                {item.key === 'markets' && (
                  <p className="text-[10px] text-gray-500 italic">
                    Hiển thị 2 thị trường đầu tiên (ưu tiên Nổi bật). Nội dung
                    quản lý tại Thị trường.
                  </p>
                )}
              </div>
            );
          })}
      </div>
    </Card>
  );
};

const HomeContentSettings = () => {
  const [activeTab, setActiveTab] = useState('homeSections');
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);
  const [homeSections, setHomeSections] = useState([]);
  const [ecovadis, setEcovadis] = useState(emptyEcovadis());
  const [career, setCareer] = useState(emptyCareer());
  const [strengths, setStrengths] = useState(null);
  const { addNotification } = useNotification();

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getSiteConfig();
        const data = res?.data?.data || {};
        setCertificates(Array.isArray(data.certificates) ? data.certificates : []);
        setHomeSections(
          Array.isArray(data.homeSections) && data.homeSections.length > 0
            ? data.homeSections
            : defaultSections()
        );
        setEcovadis({ ...emptyEcovadis(), ...(data.ecovadis || {}) });
        setCareer({ ...emptyCareer(), ...(data.career || {}) });
        setStrengths(data.strengths || null);
      } catch (err) {
        addNotification('Không tải được cấu hình', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [addNotification]);

  const tabs = useMemo(
    () => [
      { id: 'homeSections', label: 'Sections', icon: <FiLayout size={12} /> },
      { id: 'strengths', label: 'Our Strengths', icon: <FiVideo size={12} /> },
      { id: 'certificates', label: 'Chứng nhận', icon: <FiAward size={12} /> },
      { id: 'ecovadis', label: 'EcoVadis', icon: <FiAward size={12} /> },
      { id: 'career', label: 'Career', icon: <FiAward size={12} /> },
    ],
    []
  );

  return (
    <>
      <SEO
        title="Cài đặt trang chủ"
        description="Quản lý sections, chứng nhận, đánh giá hiển thị trên trang chủ"
        url="/settings/appearance/home-content"
      />
      <HeaderWithBreadcrumb
        title="Nội dung trang chủ"
        breadcrumbs={[
          { label: 'Cài đặt giao diện', path: '/settings/appearance' },
          { label: 'Nội dung trang chủ' },
        ]}
        actions={
          <Link
            to="/settings/appearance"
            className="btn-secondary flex items-center gap-1.5 text-xs"
          >
            <FiArrowLeft size={14} />
            Quay lại
          </Link>
        }
      />
      <div className="p-4 max-w-5xl mx-auto space-y-4">
        <div className="flex gap-2 border-b">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-xs font-medium flex items-center gap-1 border-b-2 -mb-px transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : (
          <>
            {activeTab === 'homeSections' && (
              <HomeSectionsTab
                initial={homeSections}
                onSave={setHomeSections}
              />
            )}
            {activeTab === 'strengths' && (
              <StrengthsTab initial={strengths} onSave={setStrengths} />
            )}
            {activeTab === 'certificates' && (
              <CertificatesTab
                initial={certificates}
                onSave={setCertificates}
              />
            )}
            {activeTab === 'ecovadis' && (
              <EcovadisTab
                initial={ecovadis}
                onSave={setEcovadis}
              />
            )}
            {activeTab === 'career' && (
              <CareerTab initial={career} onSave={setCareer} />
            )}
          </>
        )}
      </div>
    </>
  );
};

export default HomeContentSettings;
