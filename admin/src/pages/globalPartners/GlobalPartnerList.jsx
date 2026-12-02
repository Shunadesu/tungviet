import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiChevronUp,
  FiChevronDown,
  FiSearch,
  FiGlobe,
  FiCheck,
  FiDatabase,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import CountryFlagPreview from '../../components/CountryFlagPreview';
import adminApi from '../../api/adminApi';
import { useAdminStore, useNotification } from '../../hooks/useAdminStore';
import COUNTRY_OPTIONS from '../../utils/countryOptions';

const emptyForm = () => ({
  author: { vi: '', en: '' },
  role: { vi: '', en: '' },
  company: { vi: '', en: '' },
  quote: { vi: '', en: '' },
  country: { vi: '', en: '' },
  avatarUrl: '',
  active: true,
});

/** Ô nhập song ngữ (VI / EN) — 2 input cạnh nhau. */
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

/** Cảnh báo: thiếu nội dung ở một trong hai ngôn ngữ. */
const LocaleWarning = ({ value }) => {
  if (!value) return null;
  const missingVi = !(value.vi || '').trim();
  const missingEn = !(value.en || '').trim();
  if (!missingVi && !missingEn) return null;
  return (
    <p className="text-[10px] text-amber-600 mt-1">
      Thiếu {missingVi && missingEn ? 'cả hai' : missingVi ? 'tiếng Việt' : 'tiếng Anh'} — ngôn
      ngữ còn lại sẽ được dùng thay thế.
    </p>
  );
};

const GlobalPartnerList = () => {
  const { addNotification } = useNotification();
  const openConfirm = useAdminStore((s) => s.ui.openConfirm);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMenuOpen, setSeedMenuOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.getTestimonials();
      const data = res?.data?.data;
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lỗi tải dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditItem(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      author: { ...item.author },
      role: { ...item.role },
      company: { ...item.company },
      quote: { ...item.quote },
      country: { ...item.country },
      avatarUrl: item.avatarUrl || '',
      active: item.active !== false,
    });
    setModalOpen(true);
  };

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.author.vi.trim() && !form.author.en.trim()) {
        addNotification('Tên tác giả là bắt buộc', 'error');
        return;
      }
      setSaving(true);
      try {
        if (editItem) {
          await adminApi.updateTestimonial(editItem._id, form);
          addNotification('Cập nhật thành công');
        } else {
          await adminApi.createTestimonial(form);
          addNotification('Thêm đối tác thành công');
        }
        setModalOpen(false);
        await load();
      } catch (err) {
        addNotification(err.response?.data?.message || 'Lỗi', 'error');
      } finally {
        setSaving(false);
      }
    },
    [form, editItem, load, addNotification]
  );

  const handleDelete = useCallback(
    (id) => {
      openConfirm({
        title: 'Xoá đối tác',
        message: 'Xác nhận xoá đối tác toàn cầu này?',
        confirmText: 'Xoá',
        confirmStyle: 'danger',
        onConfirm: async () => {
          try {
            await adminApi.deleteTestimonial(id);
            addNotification('Xoá thành công');
            await load();
          } catch (err) {
            addNotification(err.response?.data?.message || 'Xoá thất bại', 'error');
          }
        },
      });
    },
    [openConfirm, load, addNotification]
  );

  /**
   * Nạp dữ liệu mẫu cho section "Đối tác toàn cầu".
   * mode = 'append'  → bổ sung các mục mẫu chưa có, giữ nguyên dữ liệu cũ.
   * mode = 'replace' → thay toàn bộ danh sách bằng dữ liệu mẫu.
   */
  const handleSeed = useCallback(
    (mode) => {
      setSeedMenuOpen(false);
      openConfirm({
        title: mode === 'replace' ? 'Thay thế bằng dữ liệu mẫu' : 'Thêm dữ liệu mẫu',
        message:
          mode === 'replace'
            ? 'Toàn bộ danh sách đối tác hiện tại sẽ bị thay thế bằng dữ liệu mẫu. Xác nhận?'
            : 'Các đối tác mẫu chưa có trong danh sách sẽ được thêm vào cuối. Xác nhận?',
        confirmText: mode === 'replace' ? 'Thay thế' : 'Thêm dữ liệu mẫu',
        confirmStyle: mode === 'replace' ? 'danger' : 'primary',
        onConfirm: async () => {
          setSeeding(true);
          try {
            const res = await adminApi.seedTestimonials(mode);
            const data = res?.data?.data;
            addNotification(
              data?.added
                ? `Đã nạp ${data.added} đối tác mẫu${data.skipped ? `, bỏ qua ${data.skipped} bản trùng` : ''}`
                : 'Không có dữ liệu mẫu mới để thêm',
            );
            await load();
          } catch (err) {
            addNotification(err.response?.data?.message || 'Nạp dữ liệu mẫu thất bại', 'error');
          } finally {
            setSeeding(false);
          }
        },
      });
    },
    [openConfirm, load, addNotification]
  );

  const moveItem = useCallback(
    async (idx, direction) => {
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return;
      const next = [...items];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      setItems(next);
      try {
        await adminApi.reorderTestimonials(next.map((it) => it._id));
      } catch {
        addNotification('Không lưu được thứ tự mới', 'error');
        await load();
      }
    },
    [items, load, addNotification]
  );

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploadingAvatar(true);
    try {
      const res = await adminApi.uploadImage(fd);
      const url = res.data?.url || res.data?.data?.url || '';
      if (url) setForm((p) => ({ ...p, avatarUrl: url }));
      else addNotification('Upload ảnh thất bại', 'error');
    } catch {
      addNotification('Upload ảnh thất bại', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Danh sách quốc gia đang có trong dữ liệu (để lọc).
  const usedCountries = useMemo(() => {
    const map = new Map();
    items.forEach((it) => {
      const code = COUNTRY_OPTIONS.find((c) => c.vi === it.country?.vi)?.code;
      if (code && !map.has(code)) map.set(code, it.country);
    });
    return [...map.entries()];
  }, [items]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return items.filter((it) => {
      if (countryFilter && it.country?.vi !== countryFilter) return false;
      if (!kw) return true;
      const haystack = [
        it.author?.vi,
        it.author?.en,
        it.company?.vi,
        it.company?.en,
        it.country?.vi,
        it.country?.en,
        it.role?.vi,
        it.role?.en,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(kw);
    });
  }, [items, keyword, countryFilter]);

  const selectedCountry = COUNTRY_OPTIONS.find((c) => c.vi === form.country?.vi);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO
        title="Đối tác toàn cầu"
        description="Quản lý các đánh giá hiển thị ở section Đối tác toàn cầu trên trang chủ"
        url="/global-partners"
      />
      <Header title="Đối tác toàn cầu" />

      <div className="p-4">
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <FiSearch
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm theo tên, công ty, quốc gia..."
                className="input-field text-xs pl-8"
              />
            </div>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="input-field text-xs w-auto"
            >
              <option value="">Tất cả quốc gia</option>
              {usedCountries.map(([code, country]) => (
                <option key={code} value={country.vi}>
                  {country.vi} ({country.en})
                </option>
              ))}
            </select>
            <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm">
              <FiPlus size={15} /> Thêm mới
            </button>
            <div className="relative">
              <button
                onClick={() => setSeedMenuOpen((v) => !v)}
                disabled={seeding}
                className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-60"
              >
                <FiDatabase size={15} /> {seeding ? 'Đang nạp...' : 'Dữ liệu mẫu'}
                <FiChevronDown size={14} />
              </button>
              {seedMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setSeedMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-1 z-20 w-64 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    <button
                      onClick={() => handleSeed('append')}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50"
                    >
                      <p className="text-xs font-medium text-gray-800">Bổ sung dữ liệu mẫu</p>
                      <p className="text-[10px] text-gray-500">
                        Thêm các đối tác mẫu chưa có, giữ nguyên dữ liệu hiện tại.
                      </p>
                    </button>
                    <button
                      onClick={() => handleSeed('replace')}
                      className="w-full text-left px-3 py-2 hover:bg-red-50 border-t border-gray-100"
                    >
                      <p className="text-xs font-medium text-red-600">
                        Thay toàn bộ bằng dữ liệu mẫu
                      </p>
                      <p className="text-[10px] text-gray-500">
                        Xoá danh sách hiện tại và nạp lại dữ liệu mẫu.
                      </p>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="text-[10px] text-gray-500">
            Section <strong>Đối tác toàn cầu</strong> trên trang chủ. Mỗi đối tác gồm tác giả,
            chức danh, công ty, nội dung đánh giá (VI/EN) và quốc gia — quốc gia dùng để vẽ cờ
            SVG trên website.
          </p>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              {items.length === 0
                ? 'Chưa có đối tác nào. Bấm "Thêm mới" để thêm đối tác đầu tiên.'
                : 'Không có kết quả phù hợp với bộ lọc.'}
            </div>
          ) : (
            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    <th className="px-3 py-2 w-16 text-left">Avatar</th>
                    <th className="px-3 py-2 text-left">Tác giả</th>
                    <th className="px-3 py-2 text-left">Công ty</th>
                    <th className="px-3 py-2 text-left">Quốc gia</th>
                    <th className="px-3 py-2 text-left">Nội dung (VI)</th>
                    <th className="px-3 py-2 w-20 text-center">Thứ tự</th>
                    <th className="px-3 py-2 w-16 text-center">Hiện</th>
                    <th className="px-3 py-2 w-24 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => {
                    const code =
                      COUNTRY_OPTIONS.find((c) => c.vi === item.country?.vi)?.code || null;
                    return (
                      <tr key={item._id} className="table-row">
                        <td className="px-3 py-2">
                          {item.avatarUrl ? (
                            <img
                              src={item.avatarUrl}
                              alt=""
                              className="w-9 h-9 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-[10px]">
                              {(item.author?.vi || item.author?.en || '?')
                                .split(' ')
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((w) => w[0]?.toUpperCase())
                                .join('')}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-sm font-medium text-gray-800">
                            {item.author?.vi || item.author?.en || '—'}
                          </p>
                          <p className="text-xs text-gray-500">{item.role?.vi || item.role?.en}</p>
                        </td>
                        <td className="px-3 py-2 text-sm text-gray-600">
                          {item.company?.vi || item.company?.en || '—'}
                        </td>
                        <td className="px-3 py-2">
                          {code ? (
                            <span className="inline-flex items-center gap-1.5">
                              <CountryFlagPreview code={code} />
                              <span className="text-xs text-gray-600">{item.country.vi}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-xs text-gray-600 max-w-[280px] truncate">
                            {item.quote?.vi || item.quote?.en || '—'}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => moveItem(items.indexOf(item), 'up')}
                              disabled={items.indexOf(item) === 0}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FiChevronUp size={14} />
                            </button>
                            <button
                              onClick={() => moveItem(items.indexOf(item), 'down')}
                              disabled={items.indexOf(item) === items.length - 1}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FiChevronDown size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center">
                          {item.active !== false ? (
                            <FiCheck size={14} className="text-green-600 mx-auto" />
                          ) : (
                            <span className="text-gray-300 text-xs">Ẩn</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => openEdit(item)}
                              className="p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors"
                              title="Sửa"
                            >
                              <FiEdit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                              title="Xoá"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 overflow-y-auto py-8"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <h3 className="font-semibold text-gray-800">
                  {editItem ? 'Sửa đối tác' : 'Thêm đối tác mới'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Tác giả (VI / EN) *
                  </label>
                  <LocaleField
                    value={form.author}
                    onChange={(v) => setForm((p) => ({ ...p, author: v }))}
                    placeholder="Nguyễn Văn Minh"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Chức danh (VI / EN)
                  </label>
                  <LocaleField
                    value={form.role}
                    onChange={(v) => setForm((p) => ({ ...p, role: v }))}
                    placeholder="Tổng Giám đốc"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Công ty (VI / EN)
                  </label>
                  <LocaleField
                    value={form.company}
                    onChange={(v) => setForm((p) => ({ ...p, company: v }))}
                    placeholder="Công ty CP Sơn Minh Phát"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Nội dung đánh giá (VI / EN)
                  </label>
                  <textarea
                    value={form.quote.vi}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, quote: { ...p.quote, vi: e.target.value } }))
                    }
                    rows={3}
                    placeholder="Nội dung đánh giá bằng tiếng Việt"
                    className="input-field text-xs w-full"
                  />
                  <textarea
                    value={form.quote.en}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, quote: { ...p.quote, en: e.target.value } }))
                    }
                    rows={3}
                    placeholder="Testimonial content in English"
                    className="input-field text-xs w-full mt-2"
                  />
                  <LocaleWarning value={form.quote} />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Quốc gia
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedCountry?.code || ''}
                      onChange={(e) => {
                        const selected = COUNTRY_OPTIONS.find((c) => c.code === e.target.value);
                        setForm((p) => ({
                          ...p,
                          country: selected
                            ? { vi: selected.vi, en: selected.en }
                            : { vi: '', en: '' },
                        }));
                      }}
                      className="input-field text-xs flex-1"
                    >
                      <option value="">— Chọn quốc gia —</option>
                      {COUNTRY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.vi} ({c.en})
                        </option>
                      ))}
                    </select>
                    {selectedCountry && <CountryFlagPreview code={selectedCountry.code} />}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Avatar</label>
                  <div className="flex items-center gap-3">
                    {form.avatarUrl ? (
                      <img
                        src={form.avatarUrl}
                        alt=""
                        className="w-12 h-12 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                        <FiGlobe size={16} />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="gp-avatar-upload"
                        onChange={handleAvatarUpload}
                      />
                      <label
                        htmlFor="gp-avatar-upload"
                        className="btn-secondary text-xs cursor-pointer inline-block"
                      >
                        {uploadingAvatar ? 'Đang tải...' : 'Tải ảnh'}
                      </label>
                      <input
                        type="url"
                        value={form.avatarUrl}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, avatarUrl: e.target.value }))
                        }
                        placeholder="Hoặc dán URL"
                        className="input-field text-xs w-full mt-2"
                      />
                    </div>
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.active !== false}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, active: e.target.checked }))
                    }
                    className="rounded w-3.5 h-3.5"
                  />
                  <span className="text-xs font-medium text-gray-700">
                    Hiển thị trên website
                  </span>
                </label>

                <div className="flex justify-end gap-2 pt-2 border-t">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn-secondary text-sm"
                  >
                    Huỷ
                  </button>
                  <button type="submit" disabled={saving} className="btn-primary text-sm disabled:opacity-60">
                    {saving ? 'Đang lưu...' : 'Lưu'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default GlobalPartnerList;
