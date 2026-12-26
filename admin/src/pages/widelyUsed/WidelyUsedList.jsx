import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiChevronUp,
  FiChevronDown,
  FiSearch,
  FiImage,
  FiEye,
  FiEyeOff,
  FiExternalLink,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import BulkActionBar from '../../components/BulkActionBar';
import adminApi from '../../api/adminApi';
import { useAdminStore, useNotification } from '../../hooks/useAdminStore';

const emptyForm = () => ({
  imageUrl: '',
  linkUrl: '',
  title: { vi: '', en: '' },
  description: { vi: '', en: '' },
  active: true,
});

/** Ô nhập song ngữ (VI / EN) — 2 input cạnh nhau. */
const LocaleField = ({ value, onChange, multiline = false, rows = 2 }) => {
  const inputCls = 'input-field text-xs';
  if (multiline) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <textarea
          value={value?.vi || ''}
          onChange={(e) => onChange({ ...value, vi: e.target.value })}
          placeholder="Tiếng Việt"
          rows={rows}
          className={inputCls}
        />
        <textarea
          value={value?.en || ''}
          onChange={(e) => onChange({ ...value, en: e.target.value })}
          placeholder="English"
          rows={rows}
          className={inputCls}
        />
      </div>
    );
  }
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

const WidelyUsedList = () => {
  const { addNotification } = useNotification();
  const openConfirm = useAdminStore((s) => s.ui.openConfirm);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getWidelyUsed();
      const data = res?.data?.data;
      setItems(Array.isArray(data) ? data : []);
      setSelectedIds([]);
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lỗi tải dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return items;
    return items.filter((it) =>
      [it.title?.vi, it.title?.en, it.description?.vi, it.description?.en, it.linkUrl]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(kw)
    );
  }, [items, keyword]);

  const openAdd = () => {
    setEditItem(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      imageUrl: item.imageUrl || '',
      linkUrl: item.linkUrl || '',
      title: { ...item.title },
      description: { ...item.description },
      active: item.active !== false,
    });
    setModalOpen(true);
  };

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.title.vi.trim() && !form.title.en.trim()) {
        addNotification('Tiêu đề là bắt buộc', 'error');
        return;
      }
      setSaving(true);
      try {
        if (editItem) {
          await adminApi.updateWidelyUsed(editItem._id, form);
          addNotification('Cập nhật thành công');
        } else {
          await adminApi.createWidelyUsed(form);
          addNotification('Thêm mục thành công');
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

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res.data?.url || res.data?.data?.url || '';
      if (url) setForm((p) => ({ ...p, imageUrl: url }));
      else addNotification('Upload ảnh thất bại', 'error');
    } catch {
      addNotification('Upload ảnh thất bại', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleActive = useCallback(
    async (item) => {
      try {
        await adminApi.updateWidelyUsed(item._id, {
          imageUrl: item.imageUrl || '',
          linkUrl: item.linkUrl || '',
          title: item.title,
          description: item.description,
          active: item.active === false,
        });
        addNotification(item.active === false ? 'Đã hiển thị mục' : 'Đã ẩn mục');
        await load();
      } catch (err) {
        addNotification(err.response?.data?.message || 'Cập nhật thất bại', 'error');
      }
    },
    [load, addNotification]
  );

  const handleDelete = useCallback(
    (id) => {
      openConfirm({
        title: 'Xoá mục',
        message: 'Xác nhận xoá mục này?',
        confirmText: 'Xoá',
        confirmStyle: 'danger',
        onConfirm: async () => {
          try {
            await adminApi.deleteWidelyUsed(id);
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

  const runBulk = useCallback(
    async (action, isActive) => {
      if (selectedIds.length === 0) return;
      setBulkLoading(true);
      try {
        await adminApi.bulkWidelyUsed({ ids: selectedIds, action, isActive });
        addNotification(
          action === 'delete'
            ? `Đã xoá ${selectedIds.length} mục`
            : 'Cập nhật trạng thái thành công'
        );
        await load();
      } catch (err) {
        addNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      } finally {
        setBulkLoading(false);
      }
    },
    [selectedIds, load, addNotification]
  );

  const handleBulkDelete = useCallback(() => {
    openConfirm({
      title: 'Xoá hàng loạt',
      message: `Bạn có chắc muốn xoá ${selectedIds.length} mục đã chọn? Hành động này không thể hoàn tác.`,
      confirmText: 'Xoá',
      confirmStyle: 'danger',
      onConfirm: () => runBulk('delete'),
    });
  }, [selectedIds, openConfirm, runBulk]);

  const moveItem = useCallback(
    async (idx, direction) => {
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return;
      const next = [...items];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      setItems(next);
      try {
        await adminApi.reorderWidelyUsed(next.map((it) => it._id));
        await load();
      } catch {
        addNotification('Không lưu được thứ tự mới', 'error');
        await load();
      }
    },
    [items, load, addNotification]
  );

  const toggleOne = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const filteredIds = filtered.map((it) => String(it._id));
  const allSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selectedIds.includes(id));
  const someSelected = filteredIds.some((id) => selectedIds.includes(id)) && !allSelected;

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filteredIds);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO
        title="Widely used in"
        description="Quản lý các ứng dụng hiển thị ở section Widely used in trên trang chủ"
        url="/widely-used"
      />
      <Header title="Widely used in" />

      <div className="p-4">
        <BulkActionBar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          onDelete={handleBulkDelete}
          onActivate={() => runBulk('toggleActive', true)}
          onDeactivate={() => runBulk('toggleActive', false)}
          loading={bulkLoading}
          entityName="mục"
        />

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
                placeholder="Tìm theo tiêu đề, mô tả..."
                className="input-field text-xs pl-8"
              />
            </div>
            <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm">
              <FiPlus size={15} /> Thêm mới
            </button>
          </div>

          <p className="text-[10px] text-gray-500">
            Section <strong>Widely used in</strong> trên trang chủ. Mỗi mục gồm ảnh tròn,
            tiêu đề, mô tả ngắn (VI/EN) và link chuyển trang (tuỳ chọn). Bật/tắt hoặc đổi
            tiêu đề section tại Cài đặt giao diện &gt; Nội dung trang chủ.
          </p>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              {items.length === 0
                ? 'Chưa có mục nào. Bấm "Thêm mới" để thêm mục đầu tiên.'
                : 'Không có kết quả phù hợp với bộ lọc.'}
            </div>
          ) : (
            <div className="overflow-hidden border border-gray-200 rounded-lg">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    <th className="px-3 py-2 w-8">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = someSelected;
                        }}
                        onChange={toggleSelectAll}
                        className="rounded w-3.5 h-3.5 cursor-pointer"
                        aria-label="Chọn tất cả"
                      />
                    </th>
                    <th className="px-3 py-2 w-16 text-left">Ảnh</th>
                    <th className="px-3 py-2 text-left">Tiêu đề</th>
                    <th className="px-3 py-2 text-left">Mô tả ngắn</th>
                    <th className="px-3 py-2 text-left">Link chuyển trang</th>
                    <th className="px-3 py-2 w-20 text-center">Thứ tự</th>
                    <th className="px-3 py-2 w-20 text-center">Hiển thị</th>
                    <th className="px-3 py-2 w-28 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => {
                    const idx = items.indexOf(item);
                    const checked = selectedIds.includes(String(item._id));
                    return (
                      <tr
                        key={item._id}
                        className={`table-row ${checked ? 'bg-blue-50/60' : ''}`}
                      >
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOne(String(item._id))}
                            className="rounded w-3.5 h-3.5 cursor-pointer"
                            aria-label={`Chọn ${item.title?.vi || item._id}`}
                          />
                        </td>
                        <td className="px-3 py-2">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="w-9 h-9 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                              <FiImage size={14} />
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-sm font-medium text-gray-800">
                            {item.title?.vi || item.title?.en || '—'}
                          </p>
                          {item.title?.en && (
                            <p className="text-xs text-gray-500">{item.title.en}</p>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-xs text-gray-600 max-w-[320px] truncate">
                            {item.description?.vi || item.description?.en || '—'}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          {item.linkUrl ? (
                            <a
                              href={item.linkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline max-w-[180px]"
                              title={item.linkUrl}
                            >
                              <FiExternalLink size={12} className="shrink-0" />
                              <span className="truncate">{item.linkUrl}</span>
                            </a>
                          ) : (
                            <span className="text-xs text-gray-300">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => moveItem(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FiChevronUp size={14} />
                            </button>
                            <button
                              onClick={() => moveItem(idx, 'down')}
                              disabled={idx === items.length - 1}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FiChevronDown size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded ${
                              item.active !== false
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-500'
                            }`}
                          >
                            {item.active !== false ? 'Hiện' : 'Ẩn'}
                          </span>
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
                              onClick={() => toggleActive(item)}
                              className="p-1.5 text-amber-600 hover:bg-amber-50 rounded transition-colors"
                              title={item.active !== false ? 'Ẩn' : 'Hiện'}
                            >
                              {item.active !== false ? (
                                <FiEyeOff size={14} />
                              ) : (
                                <FiEye size={14} />
                              )}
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
                  {editItem ? 'Sửa mục' : 'Thêm mục mới'}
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
                    Ảnh (ô tròn)
                  </label>
                  <div className="flex items-center gap-3">
                    {form.imageUrl ? (
                      <img
                        src={form.imageUrl}
                        alt=""
                        className="w-16 h-16 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                        <FiImage size={18} />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="widely-used-upload"
                        onChange={handleUpload}
                      />
                      <label
                        htmlFor="widely-used-upload"
                        className="btn-secondary text-xs cursor-pointer inline-block"
                      >
                        {uploading ? 'Đang tải...' : 'Tải ảnh'}
                      </label>
                      <input
                        type="url"
                        value={form.imageUrl}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, imageUrl: e.target.value }))
                        }
                        placeholder="Hoặc dán URL"
                        className="input-field text-xs w-full mt-2"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Tiêu đề (VI / EN) *
                  </label>
                  <LocaleField
                    value={form.title}
                    onChange={(v) => setForm((p) => ({ ...p, title: v }))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Mô tả ngắn (VI / EN)
                  </label>
                  <LocaleField
                    value={form.description}
                    onChange={(v) => setForm((p) => ({ ...p, description: v }))}
                    multiline
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Link chuyển trang (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    value={form.linkUrl || ''}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, linkUrl: e.target.value }))
                    }
                    placeholder="VD: /vi/markets hoặc https://example.com"
                    className="input-field text-xs w-full"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    Đường dẫn nội bộ bắt đầu bằng &quot;/&quot; sẽ mở trong trang; link http(s) sẽ mở tab mới. Để trống nếu không muốn chuyển trang.
                  </p>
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
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="btn-primary text-sm disabled:opacity-60"
                  >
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

export default WidelyUsedList;
