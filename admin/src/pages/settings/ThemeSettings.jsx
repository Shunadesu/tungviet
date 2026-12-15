import { useEffect, useMemo, useState } from 'react';
import { FiCheck, FiPlus, FiSave, FiTrash2, FiType, FiDroplet } from 'react-icons/fi';
import HeaderWithBreadcrumb from './HeaderWithBreadcrumb';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

// 5 font cố định, đều hỗ trợ tiếng Việt có dấu.
const FONT_OPTIONS = [
  { key: 'inter', label: 'Inter', stack: "'Inter', system-ui, sans-serif" },
  { key: 'beVietnamPro', label: 'Be Vietnam Pro', stack: "'Be Vietnam Pro', system-ui, sans-serif" },
  { key: 'manrope', label: 'Manrope', stack: "'Manrope', system-ui, sans-serif" },
  { key: 'plusJakartaSans', label: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { key: 'poppins', label: 'Poppins', stack: "'Poppins', system-ui, sans-serif" },
];

// Theme mẫu gợi ý. Admin có thể sửa/xoá/thêm theme khác.
const PRESET_THEMES = [
  {
    id: 'tungviet-green',
    name: 'Xanh Tùng Việt',
    primary: '#145237',
    primaryLight: '#1F6B47',
    primaryDark: '#0C3523',
    accent: '#E07A1F',
    accentLight: '#F0A55A',
  },
  {
    id: 'ocean-blue',
    name: 'Xanh dương',
    primary: '#1D4ED8',
    primaryLight: '#2563EB',
    primaryDark: '#1E3A8A',
    accent: '#F59E0B',
    accentLight: '#FBBF24',
  },
  {
    id: 'earth-orange',
    name: 'Cam đất',
    primary: '#C2410C',
    primaryLight: '#EA580C',
    primaryDark: '#7C2D12',
    accent: '#0F766E',
    accentLight: '#14B8A6',
  },
  {
    id: 'charcoal',
    name: 'Than chì',
    primary: '#334155',
    primaryLight: '#475569',
    primaryDark: '#1E293B',
    accent: '#0EA5E9',
    accentLight: '#38BDF8',
  },
];

const EMPTY_THEME = {
  id: '',
  name: '',
  primary: '#145237',
  primaryLight: '#1F6B47',
  primaryDark: '#0C3523',
  accent: '#E07A1F',
  accentLight: '#F0A55A',
};

const COLOR_FIELDS = [
  { key: 'primary', label: 'Màu chính' },
  { key: 'primaryLight', label: 'Màu chính (sáng)' },
  { key: 'primaryDark', label: 'Màu chính (đậm)' },
  { key: 'accent', label: 'Màu nhấn' },
  { key: 'accentLight', label: 'Màu nhấn (sáng)' },
];

const makeId = (name) => {
  const slug = (name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${slug || 'theme'}-${Date.now().toString(36).slice(-4)}`;
};

export default function ThemeSettings() {
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [themes, setThemes] = useState([]);
  const [activeThemeId, setActiveThemeId] = useState('');
  const [fontFamily, setFontFamily] = useState('inter');
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getSiteConfig();
        const appearance = res.data?.data?.appearance || {};
        const loadedThemes =
          Array.isArray(appearance.themes) && appearance.themes.length > 0
            ? appearance.themes
            : PRESET_THEMES;
        setThemes(loadedThemes);
        setActiveThemeId(
          loadedThemes.some((t) => t.id === appearance.activeThemeId)
            ? appearance.activeThemeId
            : loadedThemes[0]?.id || ''
        );
        setFontFamily(appearance.fontFamily || 'inter');
      } catch (err) {
        addNotification('Không tải được cấu hình giao diện', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [addNotification]);

  const activeTheme = useMemo(
    () => themes.find((t) => t.id === activeThemeId) || themes[0] || EMPTY_THEME,
    [themes, activeThemeId]
  );

  const activeFont = useMemo(
    () => FONT_OPTIONS.find((f) => f.key === fontFamily) || FONT_OPTIONS[0],
    [fontFamily]
  );

  const updateThemeField = (id, key, value) =>
    setThemes((prev) => prev.map((t) => (t.id === id ? { ...t, [key]: value } : t)));

  const removeTheme = (id) => {
    setThemes((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeThemeId === id) setActiveThemeId(next[0]?.id || '');
      return next;
    });
  };

  const addPresetTheme = (preset) => {
    const exists = themes.some((t) => t.id === preset.id);
    if (exists) {
      addNotification('Theme này đã có trong danh sách', 'error');
      return;
    }
    setThemes((prev) => [...prev, { ...preset }]);
    addNotification(`Đã thêm theme "${preset.name}"`);
  };

  const startCreateTheme = () =>
    setDraft({ ...EMPTY_THEME, id: '', name: '' });

  const saveDraftTheme = () => {
    if (!draft) return;
    const name = (draft.name || '').trim();
    if (!name) {
      addNotification('Vui lòng nhập tên theme', 'error');
      return;
    }
    const id = draft.id || makeId(name);
    setThemes((prev) => [...prev, { ...draft, id, name }]);
    setActiveThemeId(id);
    setDraft(null);
    addNotification(`Đã tạo theme "${name}"`);
  };

  const handleSave = async () => {
    if (themes.length === 0) {
      addNotification('Cần ít nhất một theme', 'error');
      return;
    }
    setSaving(true);
    try {
      await adminApi.updateAppearance({ themes, activeThemeId, fontFamily });
      addNotification('Lưu giao diện thành công');
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lỗi khi lưu giao diện', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <HeaderWithBreadcrumb title="Theme & Font" />
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <HeaderWithBreadcrumb title="Theme & Font" />
      <div className="p-6 pt-3 max-w-6xl space-y-5">
        <p className="text-xs text-gray-500">
          Chọn bảng màu và font chữ cho toàn bộ trang khách hàng. Thay đổi hiển thị trên client sau khi lưu (cache tối đa 5 phút).
        </p>

        <div className="grid lg:grid-cols-[1fr,320px] gap-5 items-start">
          <div className="space-y-5">
            {/* THEMES */}
            <div className="card p-5">
              <div className="flex items-start gap-3 pb-4 mb-4 border-b border-gray-100">
                <div className="p-2 bg-primary-50 rounded-lg text-primary">
                  <FiDroplet size={18} />
                </div>
                <div className="flex-1">
                  <h2 className="text-sm font-semibold text-gray-900">Bảng màu (theme)</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Chọn theme đang dùng. Có thể sửa màu, thêm theme từ mẫu gợi ý hoặc tạo theme mới.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {themes.map((theme) => {
                  const isActive = theme.id === activeThemeId;
                  return (
                    <div
                      key={theme.id}
                      className={`rounded-lg border p-3 transition-colors ${
                        isActive ? 'border-primary bg-primary-50/40' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setActiveThemeId(theme.id)}
                          aria-pressed={isActive}
                          className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                            isActive ? 'bg-primary border-primary text-white' : 'border-gray-300'
                          }`}
                          title="Dùng theme này"
                        >
                          {isActive && <FiCheck size={12} />}
                        </button>
                        <input
                          type="text"
                          value={theme.name}
                          onChange={(e) => updateThemeField(theme.id, 'name', e.target.value)}
                          maxLength={60}
                          className="input-field flex-1 min-w-[160px] text-xs"
                          aria-label="Tên theme"
                        />
                        <div className="flex items-center gap-1">
                          {COLOR_FIELDS.map((f) => (
                            <span
                              key={f.key}
                              title={`${f.label}: ${theme[f.key]}`}
                              className="h-5 w-5 rounded-full border border-black/10"
                              style={{ backgroundColor: theme[f.key] }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeTheme(theme.id)}
                          disabled={themes.length <= 1}
                          className="p-1 text-gray-400 hover:text-red-500 disabled:opacity-40"
                          title="Xoá theme"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>

                      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {COLOR_FIELDS.map((f) => (
                          <label key={f.key} className="flex items-center gap-2 text-[11px] text-gray-600">
                            <input
                              type="color"
                              value={theme[f.key] || '#000000'}
                              onChange={(e) => updateThemeField(theme.id, f.key, e.target.value.toUpperCase())}
                              className="h-7 w-9 rounded border border-gray-200 bg-white p-0.5 cursor-pointer"
                            />
                            <span className="truncate">{f.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={startCreateTheme} className="btn-secondary text-xs flex items-center gap-1">
                  <FiPlus size={12} /> Tạo theme mới
                </button>
              </div>

              {/* Preset suggestions */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-[11px] font-medium text-gray-500 mb-2">Theme gợi ý</p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_THEMES.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => addPresetTheme(preset)}
                      className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-[11px] text-gray-700 hover:border-primary hover:text-primary transition-colors"
                    >
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: preset.primary }} />
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Draft editor */}
              {draft && (
                <div className="mt-4 rounded-lg border border-dashed border-primary/40 p-3 bg-primary-50/20">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      placeholder="Tên theme (VD: Xanh ngọc)"
                      maxLength={60}
                      className="input-field flex-1 text-xs"
                    />
                    <button type="button" onClick={saveDraftTheme} className="btn-primary text-xs">
                      Thêm
                    </button>
                    <button type="button" onClick={() => setDraft(null)} className="text-xs text-gray-500 hover:underline">
                      Huỷ
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {COLOR_FIELDS.map((f) => (
                      <label key={f.key} className="flex items-center gap-2 text-[11px] text-gray-600">
                        <input
                          type="color"
                          value={draft[f.key] || '#000000'}
                          onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value.toUpperCase() }))}
                          className="h-7 w-9 rounded border border-gray-200 bg-white p-0.5 cursor-pointer"
                        />
                        <span className="truncate">{f.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* FONT */}
            <div className="card p-5">
              <div className="flex items-start gap-3 pb-4 mb-4 border-b border-gray-100">
                <div className="p-2 bg-primary-50 rounded-lg text-primary">
                  <FiType size={18} />
                </div>
                <div className="flex-1">
                  <h2 className="text-sm font-semibold text-gray-900">Font chữ</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    5 font có sẵn, tất cả đều hỗ trợ tiếng Việt. Font được tải từ Google Fonts trên client.
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-2">
                {FONT_OPTIONS.map((font) => {
                  const checked = font.key === fontFamily;
                  return (
                    <label
                      key={font.key}
                      className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                        checked ? 'border-primary bg-primary-50/40' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="fontFamily"
                        value={font.key}
                        checked={checked}
                        onChange={() => setFontFamily(font.key)}
                        className="text-primary"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm text-gray-900" style={{ fontFamily: font.stack }}>
                          {font.label}
                        </span>
                        <span className="block text-[11px] text-gray-500 truncate" style={{ fontFamily: font.stack }}>
                          Tùng Việt – Nhựa thông chất lượng
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* PREVIEW */}
          <div className="lg:sticky lg:top-2">
            <div className="card overflow-hidden">
              <div
                className="p-5 text-white"
                style={{
                  backgroundColor: activeTheme.primary,
                  fontFamily: activeFont.stack,
                }}
              >
                <p className="text-[10px] uppercase tracking-[0.18em] opacity-80">Preview</p>
                <h3 className="mt-2 text-lg font-bold leading-snug">
                  Giải pháp nhựa thông cho sản xuất công nghiệp
                </h3>
                <p className="mt-1 text-xs opacity-85 leading-relaxed">
                  Mô tả ngắn hiển thị trên thẻ thị trường và hero của trang chủ.
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span
                    className="inline-flex items-center rounded-lg px-4 py-2 text-xs font-semibold"
                    style={{ backgroundColor: activeTheme.accent, color: '#fff' }}
                  >
                    Khám phá
                  </span>
                  <span
                    className="inline-flex items-center rounded-lg border px-4 py-2 text-xs font-semibold"
                    style={{ borderColor: 'rgba(255,255,255,0.5)' }}
                  >
                    Liên hệ
                  </span>
                </div>
              </div>
              <div className="p-5 bg-white" style={{ fontFamily: activeFont.stack }}>
                <div
                  className="rounded-xl border p-3"
                  style={{ borderColor: activeTheme.primaryLight }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: activeTheme.primaryLight }}
                    >
                      TV
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">Tùng Việt Resin</p>
                      <p className="text-[11px] text-gray-500">Nhựa thông & polymer</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1.5 flex-wrap">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: `${activeTheme.primary}1A`, color: activeTheme.primary }}
                    >
                      Công nghệ
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: `${activeTheme.accent}1A`, color: activeTheme.accent }}
                    >
                      Ứng dụng
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-gray-500">
                  Màu chính: <span className="font-mono">{activeTheme.primary}</span>
                  {' · '}
                  Font: <span className="font-medium">{activeFont.label}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-primary mt-3 w-full flex items-center justify-center gap-1 text-xs disabled:opacity-60"
            >
              <FiSave size={14} />
              {saving ? 'Đang lưu...' : 'Lưu giao diện'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
