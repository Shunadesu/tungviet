import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiUpload, FiX, FiFile, FiImage, FiList, FiChevronDown, FiChevronUp, FiPlus, FiTrash2, FiPackage, FiCheck, FiCpu, FiExternalLink, FiSearch } from 'react-icons/fi';
import HeaderWithBreadcrumb from '../settings/HeaderWithBreadcrumb';
import RichEditor from '../../components/RichEditor';
import ImageUploadField from '../../components/ImageUploadField';
import Skeleton from '../../components/Skeleton';
import Modal from '../../components/Modal';
import SEO from '../../components/SEO';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';
import useFormDraft from '../../hooks/useFormDraft';

const MultiIndustrySelect = ({ items, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const selectedIds = Array.isArray(selected) ? selected : [];
  const selectedSet = new Set(selectedIds);
  const selectedNodes = items.filter((m) => selectedSet.has(m._id));

  const toggle = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  };

  const remove = (id, e) => {
    e.stopPropagation();
    onChange(selectedIds.filter((x) => x !== id));
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="input-field text-xs flex items-center justify-between w-full"
      >
        <span className="truncate text-left flex-1">
          {selectedNodes.length === 0
            ? '— Chọn ngành hàng (có thể chọn nhiều) —'
            : `Đã chọn ${selectedNodes.length} ngành`}
        </span>
        {open ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
      </button>
      {selectedNodes.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {selectedNodes.map((m) => (
            <span
              key={m._id}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-lg"
            >
              {m.name}
              <button type="button" onClick={(e) => remove(m._id, e)} className="hover:text-red-500">
                <FiX size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
      {open && (
        <div className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
          {items.length === 0 ? (
            <p className="text-xs text-gray-400 px-3 py-3">Chưa có ngành hàng nào.</p>
          ) : (
            <ul className="py-1">
              {items.map((m) => (
                <li key={m._id}>
                  <label className="flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={selectedSet.has(m._id)}
                      onChange={() => toggle(m._id)}
                      className="rounded w-3.5 h-3.5"
                    />
                    <span className="flex-1 truncate">{m.name}</span>
                    {m.nameEn && (
                      <span className="text-[10px] text-gray-400 truncate">{m.nameEn}</span>
                    )}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

const MultiProductLineSelect = ({ items, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const selectedIds = Array.isArray(selected) ? selected : [];
  const selectedSet = new Set(selectedIds);
  const selectedNodes = items.filter((c) => selectedSet.has(c._id));

  const toggle = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  };

  const remove = (id, e) => {
    e.stopPropagation();
    onChange(selectedIds.filter((x) => x !== id));
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="input-field text-xs flex items-center justify-between w-full"
      >
        <span className="truncate text-left flex-1">
          {selectedNodes.length === 0
            ? '— Chọn danh mục (có thể chọn nhiều) —'
            : selectedNodes.map((c) => c.name).join(', ')}
        </span>
        {open ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
      </button>
      {selectedNodes.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {selectedNodes.map((c) => (
            <span
              key={c._id}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-purple-50 text-purple-700 rounded-lg"
            >
              {c.name}
              <button type="button" onClick={(e) => remove(c._id, e)} className="hover:text-red-500">
                <FiX size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
      {open && (
        <div className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
          {items.length === 0 ? (
            <p className="text-xs text-gray-400 px-3 py-3">Chưa có danh mục nào.</p>
          ) : (
            <ul className="py-1">
              {items.map((c) => (
                <li key={c._id}>
                  <label className="flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={selectedSet.has(c._id)}
                      onChange={() => toggle(c._id)}
                      className="rounded w-3.5 h-3.5"
                    />
                    <span className="flex-1 truncate">{c.name}</span>
                    {c.nameEn && (
                      <span className="text-[10px] text-gray-400 truncate">{c.nameEn}</span>
                    )}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

const emptyApplication = {
  title: '',
  titleEn: '',
  description: '',
  descriptionEn: '',
  imageUrl: '',
  order: 0,
  isActive: true,
};

const MultiMarketSelect = ({ items, selected, onChange, disabled }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedIds = Array.isArray(selected) ? selected : [];
  const selectedSet = new Set(selectedIds);
  const selectedNodes = items.filter((m) => selectedSet.has(m._id));

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const toggle = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
    // Auto-close dropdown after selection for better UX
    setTimeout(() => setOpen(false), 150);
  };

  const remove = (id, e) => {
    e.stopPropagation();
    onChange(selectedIds.filter((x) => x !== id));
  };

  return (
    <div ref={dropdownRef} className={`relative ${disabled ? 'opacity-60 pointer-events-none' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="input-field text-xs flex items-center justify-between w-full"
        disabled={disabled}
      >
        <span className="truncate text-left flex-1">
          {selectedNodes.length === 0
            ? '— Chọn thị trường (có thể chọn nhiều) —'
            : `Đã chọn ${selectedNodes.length} thị trường`}
        </span>
        {open ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
      </button>
      {selectedNodes.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {selectedNodes.map((m) => (
            <span
              key={m._id}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded-lg border border-amber-200"
            >
              {m.title}
              <button type="button" onClick={(e) => remove(m._id, e)} className="hover:text-red-500">
                <FiX size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
      {open && !disabled && (
        <div className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
          {items.length === 0 ? (
            <p className="text-xs text-gray-400 px-3 py-3">
              Chưa có cây ngành nào trong ngành này. Tạo cây ngành trước.
            </p>
          ) : (
            <ul className="py-1">
              {items.map((m) => (
                <li key={m._id}>
                  <label className="flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={selectedSet.has(m._id)}
                      onChange={() => toggle(m._id)}
                      className="rounded w-3.5 h-3.5"
                    />
                    <span className="flex-1 truncate">{m.title}</span>
                    {m.titleEn && (
                      <span className="text-[10px] text-gray-400 truncate">{m.titleEn}</span>
                    )}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

const emptyForm = {
  productCode: '',
  name: '',
  nameEn: '',
  description: '',
  descriptionEn: '',
  imageUrl: '',
  gallery: [],
  industries: [],
  productLines: [],
  marketIds: [],
  marketEntries: [],
  price: 0,
  priceVisible: true,
  webStatus: 'draft',
  targetAudience: '',
  softeningPoint: '',
  acidValue: '',
  color: '',
  attributes: {},
  applications: [],
  benefits: '',
  benefitsEn: '',
  tdsUrl: '',
  isActive: true,
  isFeatured: false,
  isNew: false,
  displayOrder: 0,
};

const WEB_STATUS_OPTIONS = [
  { value: 'draft', label: 'Nháp' },
  { value: 'published', label: 'Đã xuất bản' },
  { value: 'archived', label: 'Lưu trữ' },
];

const ApplicationEditor = ({ items, onChange }) => {
  const { addNotification } = useNotification();
  const [modal, setModal] = useState({ open: false, index: null, draft: emptyApplication });
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setModal({
      open: true,
      index: null,
      draft: { ...emptyApplication, order: items.length },
    });
  };

  const openEdit = (idx) => {
    setModal({
      open: true,
      index: idx,
      draft: { ...emptyApplication, ...items[idx] },
    });
  };

  const closeModal = () =>
    setModal({ open: false, index: null, draft: { ...emptyApplication } });

  const updateDraft = (patch) =>
    setModal((m) => ({ ...m, draft: { ...m.draft, ...patch } }));

  const handleSave = () => {
    if (!modal.draft.title?.trim() && !modal.draft.titleEn?.trim()) {
      addNotification('Vui lòng nhập tiêu đề ứng dụng (VI hoặc EN)', 'error');
      return;
    }
    const cleanOrder = Number(modal.draft.order) || 0;
    if (modal.index === null) {
      onChange([...items, { ...modal.draft, order: cleanOrder }]);
    } else {
      const next = items.map((it, i) =>
        i === modal.index ? { ...it, ...modal.draft, order: cleanOrder } : it
      );
      onChange(next);
    }
    closeModal();
  };

  const handleRemove = (idx) => {
    if (!window.confirm('Bạn có chắc muốn xoá ứng dụng này?')) return;
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1 text-xs font-semibold text-gray-700">
          <FiPackage size={14} />
          Ứng dụng sản phẩm (có ảnh + mô tả)
        </label>
        <button
          type="button"
          onClick={openCreate}
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          <FiPlus size={12} />
          Thêm ứng dụng
        </button>
      </div>
      <p className="text-[10px] text-gray-500">
        Mỗi ứng dụng của sản phẩm. Khi sản phẩm được chọn trong "Ứng dụng" của cây ngành thị trường, bạn sẽ chọn được ứng dụng cụ thể này.
      </p>

      {items.length === 0 ? (
        <p className="text-[11px] text-gray-400 italic">Chưa có ứng dụng nào.</p>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-2 py-2 text-left font-medium w-10">#</th>
                <th className="px-2 py-2 text-left font-medium w-14">Ảnh</th>
                <th className="px-2 py-2 text-left font-medium">Tiêu đề (VI / EN)</th>
                <th className="px-2 py-2 text-left font-medium">Mô tả (VI / EN)</th>
                <th className="px-2 py-2 text-center font-medium w-16">Thứ tự</th>
                <th className="px-2 py-2 text-center font-medium w-20">Hiển thị</th>
                <th className="px-2 py-2 text-right font-medium w-28">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item, idx) => (
                <tr key={`app-${idx}`} className="hover:bg-gray-50/50">
                  <td className="px-2 py-2 text-gray-500 align-middle">{idx + 1}</td>
                  <td className="px-2 py-2 align-middle">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt=""
                        className="w-9 h-9 rounded object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded bg-gray-100 flex items-center justify-center text-gray-400">
                        <FiImage size={13} />
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-2 align-middle">
                    <div className="font-medium text-gray-800">
                      {item.title || <span className="text-gray-400 italic">(Chưa đặt tên)</span>}
                    </div>
                    {item.titleEn && (
                      <div className="text-[10px] text-gray-500 truncate max-w-[220px]">
                        {item.titleEn}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-2 align-middle max-w-[240px]">
                    {item.description && (
                      <div className="text-[11px] text-gray-600 truncate" title={item.description}>
                        {item.description}
                      </div>
                    )}
                    {item.descriptionEn && (
                      <div className="text-[10px] text-gray-400 truncate" title={item.descriptionEn}>
                        {item.descriptionEn}
                      </div>
                    )}
                    {!item.description && !item.descriptionEn && (
                      <span className="text-[10px] text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-2 py-2 align-middle text-center text-gray-700">
                    {item.order ?? 0}
                  </td>
                  <td className="px-2 py-2 align-middle text-center">
                    {item.isActive !== false ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-green-50 text-green-700">
                        Bật
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-500">
                        Tắt
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 align-middle">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(idx)}
                        className="px-2 py-1 text-[10px] font-medium text-blue-700 bg-blue-50 rounded hover:bg-blue-100"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100"
                        title="Xóa"
                      >
                        <FiTrash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modal.open}
        onClose={closeModal}
        title={modal.index === null ? 'Thêm ứng dụng' : 'Sửa ứng dụng'}
        size="lg"
      >
        <div className="space-y-3">
          <ImageUploadField
            label="Ảnh ứng dụng"
            value={modal.draft.imageUrl || ''}
            onChange={(url) => updateDraft({ imageUrl: url })}
            onUpload={async (file) => {
              setUploading(true);
              try {
                const res = await adminApi.uploadImage(file);
                const url = res?.data?.url || res?.data?.data?.url || '';
                if (url) updateDraft({ imageUrl: url });
                else addNotification('Upload ảnh thất bại', 'error');
              } catch {
                addNotification('Upload ảnh thất bại', 'error');
              } finally {
                setUploading(false);
              }
            }}
            uploading={uploading}
            compact
          />
          <div className="grid md:grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Tiêu đề (VI) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={modal.draft.title || ''}
                onChange={(e) => updateDraft({ title: e.target.value })}
                className="input-field text-xs"
                placeholder="VD: Sơn lót"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Tiêu đề (EN)
              </label>
              <input
                type="text"
                value={modal.draft.titleEn || ''}
                onChange={(e) => updateDraft({ titleEn: e.target.value })}
                className="input-field text-xs"
                placeholder="English title"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Mô tả (VI)
              </label>
              <textarea
                rows={3}
                value={modal.draft.description || ''}
                onChange={(e) => updateDraft({ description: e.target.value })}
                className="input-field text-xs"
                placeholder="Mô tả ngắn tiếng Việt"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Mô tả (EN)
              </label>
              <textarea
                rows={3}
                value={modal.draft.descriptionEn || ''}
                onChange={(e) => updateDraft({ descriptionEn: e.target.value })}
                className="input-field text-xs"
                placeholder="Short English description"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Thứ tự
              </label>
              <input
                type="number"
                value={modal.draft.order ?? 0}
                onChange={(e) =>
                  updateDraft({ order: Number(e.target.value) || 0 })
                }
                className="input-field w-24 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer select-none mt-5">
              <input
                type="checkbox"
                checked={modal.draft.isActive !== false}
                onChange={(e) => updateDraft({ isActive: e.target.checked })}
                className="rounded w-3.5 h-3.5"
              />
              <span className="text-xs font-medium">Hiển thị</span>
            </label>
          </div>
          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={closeModal} className="btn-secondary text-xs">
              Hủy
            </button>
            <button type="button" onClick={handleSave} className="btn-primary text-xs">
              {modal.index === null ? 'Thêm' : 'Lưu'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ── Multi-select component for technologies/applications ────────────────────
const MultiSelectDropdown = ({ 
  items, 
  selected, 
  onChange, 
  placeholder, 
  disabled,
  emptyMessage = "Chưa có dữ liệu"
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedIds = Array.isArray(selected) ? selected : [];
  const selectedSet = new Set(selectedIds.map(String));
  const selectedNodes = items.filter((item) => selectedSet.has(String(item._id)));

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const toggle = (id) => {
    const next = new Set(selectedIds.map(String));
    const sid = String(id);
    if (next.has(sid)) next.delete(sid);
    else next.add(sid);
    onChange(Array.from(next));
    // Auto-close dropdown after selection for better UX
    setTimeout(() => setOpen(false), 150);
  };

  const remove = (id, e) => {
    e.stopPropagation();
    onChange(selectedIds.filter((x) => String(x) !== String(id)));
  };

  return (
    <div ref={dropdownRef} className={`relative ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <button
        type="button"
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        className="input-field text-xs flex items-center justify-between w-full min-h-[36px]"
      >
        <span className="truncate text-left flex-1">
          {selectedNodes.length === 0
            ? placeholder
            : `Đã chọn ${selectedNodes.length}`}
        </span>
        {open ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
      </button>
      
      {selectedNodes.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {selectedNodes.map((node) => (
            <span
              key={String(node._id)}
              className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200"
            >
              {node.title || node.titleEn || node.name}
              <button 
                type="button" 
                onClick={(e) => remove(node._id, e)} 
                className="hover:text-red-600"
              >
                <FiX size={10} />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && !disabled && (
        <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto bg-white border border-gray-300 rounded-lg shadow-xl">
          {items.length === 0 ? (
            <p className="text-xs text-gray-400 px-3 py-2">{emptyMessage}</p>
          ) : (
            <ul className="py-1">
              {items.map((item) => {
                const isChecked = selectedSet.has(String(item._id));
                return (
                  <li key={String(item._id)}>
                    <label className="flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggle(item._id)}
                        className="rounded w-3.5 h-3.5"
                      />
                      <span className="flex-1">{item.title || item.titleEn || item.name}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

// ── Per-Market Techs & Apps Table ───────────────────────────────────────────
const MarketAppsTechsPanel = ({ markets, entries, onChange }) => {
  const [filter, setFilter] = useState('selected'); // all | selected | unselected
  const [search, setSearch] = useState('');
  const selectedSet = new Set((entries || []).map((e) => String(e.marketId)));

  const filteredMarkets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (markets || []).filter((market) => {
      const isActive = selectedSet.has(String(market._id));
      if (filter === 'selected' && !isActive) return false;
      if (filter === 'unselected' && isActive) return false;
      if (!q) return true;
      return [market.title, market.titleEn]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markets, entries, filter, search]);

  const visibleAllSelected =
    filteredMarkets.length > 0 &&
    filteredMarkets.every((m) => selectedSet.has(String(m._id)));
  const visibleSomeSelected = filteredMarkets.some((m) =>
    selectedSet.has(String(m._id))
  );

  const toggleVisible = () => {
    const visibleIds = filteredMarkets.map((m) => String(m._id));
    if (visibleAllSelected) {
      onChange(
        (entries || []).filter((e) => !visibleIds.includes(String(e.marketId)))
      );
    } else {
      const next = [...(entries || [])];
      for (const market of filteredMarkets) {
        if (!next.some((e) => String(e.marketId) === String(market._id))) {
          next.push({
            marketId: market._id,
            technologyIds: [],
            applicationIds: [],
          });
        }
      }
      onChange(next);
    }
  };

  const toggleMarket = (marketId) => {
    if (selectedSet.has(String(marketId))) {
      onChange((entries || []).filter((e) => String(e.marketId) !== String(marketId)));
    } else {
      onChange([...(entries || []), { marketId, technologyIds: [], applicationIds: [] }]);
    }
  };

  const updateEntry = (marketId, patch) => {
    const next = (entries || []).map((e) =>
      String(e.marketId) === String(marketId) ? { ...e, ...patch } : e
    );
    onChange(next);
  };

  return (
    <div className="mt-3">
      {/* Toolbar: search + tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
        <div className="relative flex-1">
          <FiSearch
            size={13}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm thị trường..."
            className="input-field text-xs pl-8 pr-8 py-1.5"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FiX size={12} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-0.5 bg-gray-50">
          {[
            { id: 'selected', label: `Đã chọn (${selectedSet.size})` },
            { id: 'unselected', label: 'Chưa chọn' },
            { id: 'all', label: `Tất cả (${(markets || []).length})` },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                filter === opt.id
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-slate-700 text-white">
            <tr>
              <th className="px-3 py-2.5 text-center font-semibold w-10">
                <input
                  type="checkbox"
                  className="rounded w-4 h-4"
                  checked={visibleAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = !visibleAllSelected && visibleSomeSelected;
                  }}
                  onChange={toggleVisible}
                  disabled={filteredMarkets.length === 0}
                  aria-label="Chọn/bỏ chọn tất cả đang hiển thị"
                />
              </th>
              <th className="px-3 py-2.5 text-left font-semibold">Thị trường</th>
              <th className="px-3 py-2.5 text-left font-semibold w-1/4">
                <div className="flex items-center gap-1.5">
                  <FiCpu size={13} />
                  Công nghệ
                </div>
              </th>
              <th className="px-3 py-2.5 text-left font-semibold w-1/4">
                <div className="flex items-center gap-1.5">
                  <FiPackage size={13} />
                  Ứng dụng
                </div>
              </th>
            </tr>
          </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {markets.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-3 py-6 text-center text-gray-400 italic">
                Chưa có thị trường nào.
              </td>
            </tr>
          ) : filteredMarkets.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-3 py-6 text-center text-gray-400 italic">
                {filter === 'selected' ? (
                  <span className="not-italic">
                    Chưa chọn thị trường nào.{' '}
                    <button
                      type="button"
                      onClick={() => setFilter('all')}
                      className="text-primary hover:underline font-medium"
                    >
                      Xem tất cả thị trường
                    </button>
                  </span>
                ) : search.trim() ? (
                  'Không tìm thấy thị trường phù hợp'
                ) : (
                  'Không có thị trường ở mục này'
                )}
              </td>
            </tr>
          ) : (
            filteredMarkets.map((market) => {
              const entry = (entries || []).find(
                (e) => String(e.marketId) === String(market._id)
              );
              const isActive = Boolean(entry);
              const techs = Array.isArray(market.technologies) ? market.technologies : [];
              const apps = Array.isArray(market.applications) ? market.applications : [];

              return (
                <tr
                  key={String(market._id)}
                  className={`transition-colors ${
                    isActive ? 'bg-amber-50/40 hover:bg-amber-50/60' : 'hover:bg-gray-50/50'
                  }`}
                >
                  <td className="px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      className="rounded w-4 h-4"
                      checked={isActive}
                      onChange={() => toggleMarket(market._id)}
                    />
                  </td>
                  <td className="px-3 py-3 align-top">
                    <div className="font-semibold text-gray-800">
                      {market.title || market.titleEn || '—'}
                    </div>
                    {market.titleEn && (
                      <div className="text-[10px] text-gray-500 mt-0.5">{market.titleEn}</div>
                    )}
                  </td>
                  <td className="px-3 py-3 align-top">
                    <MultiSelectDropdown
                      items={techs}
                      selected={(entry || {}).technologyIds || []}
                      onChange={(ids) => updateEntry(market._id, { technologyIds: ids })}
                      placeholder="—"
                      disabled={!isActive || techs.length === 0}
                      emptyMessage="Chưa có công nghệ"
                    />
                  </td>
                  <td className="px-3 py-3 align-top">
                    <MultiSelectDropdown
                      items={apps}
                      selected={(entry || {}).applicationIds || []}
                      onChange={(ids) => updateEntry(market._id, { applicationIds: ids })}
                      placeholder="—"
                      disabled={!isActive || apps.length === 0}
                      emptyMessage="Chưa có ứng dụng"
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
};

// ── Technical Specs Table (dynamic columns) ─────────────────────────────────
const SpecsTablePanel = ({ columns, formData, setFormData }) => {
  const [filter, setFilter] = useState('all'); // all | selected | unselected
  const [search, setSearch] = useState('');

  const sortedColumns = useMemo(
    () => (columns || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [columns]
  );

  const attributes = formData.attributes || {};
  const isEnabled = (column) => Object.hasOwn(attributes, column.key);
  const selectedCount = sortedColumns.filter(isEnabled).length;

  const filteredColumns = useMemo(() => {
    const q = search.trim().toLowerCase();
    const attrs = formData.attributes || {};
    return sortedColumns.filter((column) => {
      const enabled = Object.hasOwn(attrs, column.key);
      if (filter === 'selected' && !enabled) return false;
      if (filter === 'unselected' && enabled) return false;
      if (!q) return true;
      return [column.name, column.nameEn]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sortedColumns, formData.attributes, filter, search]);

  const visibleAllSelected =
    filteredColumns.length > 0 && filteredColumns.every(isEnabled);
  const visibleSomeSelected = filteredColumns.some(isEnabled);

  const setEnabled = (column, checked) => {
    setFormData((prev) => {
      const enKey = `${column.key}En`;
      const prevAttrs = prev.attributes || {};
      if (!checked) {
        // Uncheck: remove key from attributes entirely
        const { [column.key]: _removed, [enKey]: _removedEn, ...restAttrs } = prevAttrs;
        return { ...prev, attributes: restAttrs };
      }
      // Check: add key with empty string, user must type
      return {
        ...prev,
        attributes: {
          ...prevAttrs,
          [column.key]: prevAttrs[column.key] ?? '',
        },
      };
    });
  };

  const toggleVisible = () => {
    setFormData((prev) => {
      const nextAttrs = { ...(prev.attributes || {}) };
      for (const column of filteredColumns) {
        const enKey = `${column.key}En`;
        if (visibleAllSelected) {
          delete nextAttrs[column.key];
          delete nextAttrs[enKey];
        } else if (!Object.hasOwn(nextAttrs, column.key)) {
          nextAttrs[column.key] = '';
        }
      }
      return { ...prev, attributes: nextAttrs };
    });
  };

  return (
    <div>
      {/* Toolbar: search + tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
        <div className="relative flex-1">
          <FiSearch
            size={13}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm thông số..."
            className="input-field text-xs pl-8 pr-8 py-1.5"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FiX size={12} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-0.5 bg-gray-50">
          {[
            { id: 'selected', label: `Đã chọn (${selectedCount})` },
            { id: 'unselected', label: 'Chưa chọn' },
            { id: 'all', label: `Tất cả (${sortedColumns.length})` },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                filter === opt.id
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-3 py-2 text-center font-semibold text-gray-600 w-8">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                  checked={visibleAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = !visibleAllSelected && visibleSomeSelected;
                  }}
                  onChange={toggleVisible}
                  disabled={filteredColumns.length === 0}
                  aria-label="Chọn/bỏ chọn tất cả đang hiển thị"
                />
              </th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600 w-8">STT</th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">Tên thông số</th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600 w-24">Đơn vị</th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">Giá trị</th>
              <th className="px-3 py-2 text-left font-semibold text-gray-600">Giá trị (EN)</th>
            </tr>
          </thead>
          <tbody>
            {filteredColumns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-gray-400 italic">
                  {filter === 'selected' ? (
                    <span className="not-italic">
                      Chưa chọn thông số nào.{' '}
                      <button
                        type="button"
                        onClick={() => setFilter('all')}
                        className="text-primary hover:underline font-medium"
                      >
                        Xem tất cả thông số
                      </button>
                    </span>
                  ) : search.trim() ? (
                    'Không tìm thấy thông số phù hợp'
                  ) : (
                    'Không có thông số ở mục này'
                  )}
                </td>
              </tr>
            ) : (
              filteredColumns.map((column) => {
                const enabled = isEnabled(column);
                const attrVal =
                  attributes[column.key] ?? formData[column.key] ?? '';
                const attrValEn = attributes[`${column.key}En`] ?? '';
                return (
                  <tr
                    key={column._id || column.key}
                    className={`border-b border-gray-100 last:border-0 transition-colors ${
                      enabled ? 'bg-amber-50/40 hover:bg-amber-50/60' : 'hover:bg-gray-50/50'
                    }`}
                  >
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) => setEnabled(column, e.target.checked)}
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-3 py-2 text-gray-400 text-[10px]">
                      {sortedColumns.indexOf(column) + 1}
                    </td>
                    <td className="px-3 py-2 font-medium text-gray-700">
                      {column.name}
                      {column.nameEn && (
                        <span className="block text-[10px] text-gray-400">{column.nameEn}</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {column.unit ? (
                        <span
                          className="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px]"
                          dangerouslySetInnerHTML={{ __html: column.unit }}
                        />
                      ) : (
                        <span className="text-[10px] text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={attrVal}
                        disabled={!enabled}
                        onChange={(event) =>
                          setFormData((previous) => {
                            const val = event.target.value;
                            const isLegacy = ['softeningPoint', 'acidValue', 'color'].includes(column.key);
                            return {
                              ...previous,
                              ...(isLegacy ? { [column.key]: val } : {}),
                              attributes: {
                                ...previous.attributes,
                                [column.key]: val,
                              },
                            };
                          })
                        }
                        className="input-field text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="Giá trị"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={attrValEn}
                        disabled={!enabled}
                        onChange={(event) =>
                          setFormData((previous) => ({
                            ...previous,
                            attributes: {
                              ...previous.attributes,
                              [`${column.key}En`]: event.target.value,
                            },
                          }))
                        }
                        className="input-field text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="Value"
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploadingTDS, setUploadingTDS] = useState(false);

  const [formData, setFormData] = useState({ ...emptyForm });
  const [columns, setColumns] = useState([]);
  const [mainTrees, setMainTrees] = useState([]);
  const [categories, setCategories] = useState([]);
  const [marketTrees, setMarketTrees] = useState([]);

  const draftKey = `draft:product:${isEditing ? `edit:${id}` : 'new'}`;
  const { loadedFromDraft, clearDraft } = useFormDraft(
    draftKey,
    formData,
    setFormData,
    { enabled: !loading }
  );

  useEffect(() => {
    fetchColumns();
    fetchMainTrees();
    fetchCategories();
    fetchMarketTrees();
    if (isEditing) {
      fetchProduct();
    } else {
      // Check if productLine and industry query params exist
      const urlParams = new URLSearchParams(window.location.search);
      const productLineParam = urlParams.get('productLine');
      const industryParam = urlParams.get('industry');
      
      const updates = {};
      if (productLineParam) {
        updates.productLines = [productLineParam];
      }
      // Don't set industry from URL param, fetchCategoryName will handle it
      
      if (Object.keys(updates).length > 0) {
        setFormData(prev => ({ ...prev, ...updates }));
        
        // Auto-fill product name AND industry from category
        if (productLineParam) {
          fetchCategoryName(productLineParam);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchColumns = async () => {
    try {
      const res = await adminApi.getProductColumns();
      const items = Array.isArray(res.data?.data) ? res.data.data : [];
      setColumns(
        items.filter((column) => column.isActive !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      );
    } catch (error) {
      console.error('Error loading product columns:', error);
    }
  };

  const fetchMainTrees = async () => {
    try {
      const res = await adminApi.getMainTrees();
      const items = Array.isArray(res.data?.data) ? res.data.data : [];
      setItemsInOrder(items, setMainTrees);
    } catch (error) {
      console.error('Error loading main trees:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await adminApi.getCategories();
      const items = Array.isArray(res.data?.data) ? res.data.data : [];
      setItemsInOrder(items, setCategories);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const fetchCategoryName = async (categoryId) => {
    try {
      const res = await adminApi.getCategory(categoryId);
      const category = res.data?.data;
      if (category) {
        const updates = {
          name: category.name || '',
          nameEn: category.nameEn || ''
        };
        
        // Also auto-fill industry from category's mainTree
        if (category.mainTree) {
          const industryId = typeof category.mainTree === 'object' ? category.mainTree._id : category.mainTree;
          if (industryId) {
            updates.industries = [industryId];
          }
        }
        
        setFormData(prev => ({
          ...prev,
          ...updates
        }));
      }
    } catch (error) {
      console.error('Error loading category name:', error);
    }
  };

  const fetchMarketTrees = async () => {
    try {
      // Load all active markets so the picker isn't blocked when industries change.
      const res = await adminApi.getMarketTrees();
      const items = Array.isArray(res.data?.data) ? res.data.data : [];
      setItemsInOrder(items, setMarketTrees);
    } catch (error) {
      console.error('Error loading market trees:', error);
    }
  };

  const setItemsInOrder = (items, setter) => {
    setter([...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.name || '').localeCompare(b.name || '')));
  };

  const fetchProduct = async () => {
    try {
      const res = await adminApi.getProduct(id);
      const product = res.data.data;
      const industriesRaw = Array.isArray(product.industries) ? product.industries : [];
      const industries = industriesRaw
        .map((m) => (m && typeof m === 'object' ? m._id : m))
        .filter(Boolean);
      const productLinesRaw = Array.isArray(product.productLines) ? product.productLines : [];
      const productLines = productLinesRaw
        .map((c) => (c && typeof c === 'object' ? c._id : c))
        .filter(Boolean);
      const marketIdsRaw = Array.isArray(product.marketIds) ? product.marketIds : [];
      const marketIds = marketIdsRaw
        .map((m) => (m && typeof m === 'object' ? m._id : m))
        .filter(Boolean);
      const marketEntriesRaw = Array.isArray(product.marketEntries)
        ? product.marketEntries
        : [];
      const marketEntries = marketEntriesRaw
        .map((e) => ({
          marketId: e && typeof e.marketId === 'object' ? e.marketId?._id : e?.marketId,
          technologyIds: Array.isArray(e?.technologyIds)
            ? e.technologyIds.map((id) => (id && typeof id === 'object' ? id?._id : id)).filter(Boolean)
            : [],
          applicationIds: Array.isArray(e?.applicationIds)
            ? e.applicationIds.map((id) => (id && typeof id === 'object' ? id?._id : id)).filter(Boolean)
            : [],
        }))
        .filter((e) => e.marketId);
      setFormData({
        productCode: product.productCode || '',
        name: product.name || '',
        nameEn: product.nameEn || '',
        description: product.description || '',
        descriptionEn: product.descriptionEn || '',
        imageUrl: product.imageUrl || '',
        gallery: Array.isArray(product.gallery) ? product.gallery : [],
        industries,
        productLines,
        marketIds,
        marketEntries,
        price: product.price ?? 0,
        priceVisible: product.priceVisible !== false,
        webStatus: product.webStatus || 'draft',
        targetAudience: product.targetAudience || '',
        softeningPoint: product.softeningPoint || product.attributes?.softeningPoint || '',
        acidValue: product.acidValue || product.attributes?.acidValue || '',
        color: product.color || product.attributes?.color || '',
        attributes: {
          ...(product.attributes && typeof product.attributes === 'object' ? product.attributes : {}),
          // Also include legacy top-level fields in attributes so isActive/inputs work
          ...(product.softeningPoint ? { softeningPoint: product.softeningPoint } : {}),
          ...(product.acidValue ? { acidValue: product.acidValue } : {}),
          ...(product.color ? { color: product.color } : {}),
        },
        applications: Array.isArray(product.applications)
          ? product.applications.map((a) => ({
              ...emptyApplication,
              ...(typeof a === 'object' && a !== null ? a : { title: String(a || '') }),
            }))
          : [],
        benefits: Array.isArray(product.benefits) ? product.benefits.join('\n') : '',
        benefitsEn: Array.isArray(product.benefitsEn) ? product.benefitsEn.join('\n') : '',
        tdsUrl: product.tdsUrl || '',
        isActive: product.isActive !== false,
        isFeatured: product.isFeatured === true,
        isNew: product.isNew === true,
        displayOrder: Number.isFinite(Number(product.displayOrder))
          ? Number(product.displayOrder)
          : 0,
      });
    } catch (error) {
      addNotification('Không tải được thông tin sản phẩm', 'error');
      navigate('/products');
    } finally {
      setLoading(false);
      clearDraft(); // Clear stale draft so it cannot overwrite freshly fetched server data
    }
  };

  const handleCancel = () => {
    clearDraft();
    navigate('/products');
  };

  // Keep `marketEntries` aligned with the list of chosen markets.
  const handleMarketEntriesChange = (nextEntries) => {
    setFormData((prev) => ({ ...prev, marketEntries: nextEntries }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...formData,
        attributes: Object.fromEntries(
          Object.entries({ ...formData.attributes }).filter(([, v]) => v != null)
        ),
        applications: (formData.applications || []).filter(
          (a) => a && (a.title || a.titleEn)
        ),
        benefits: String(formData.benefits || '')
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
        benefitsEn: String(formData.benefitsEn || '')
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
        industries: (formData.industries || []).filter(Boolean),
        productLines: (formData.productLines || []).filter(Boolean),
        marketIds: (formData.marketIds || []).filter(Boolean),
        marketEntries: (formData.marketEntries || [])
          .filter((e) => e && e.marketId)
          .map((e) => ({
            marketId: String(e.marketId),
            technologyIds: (e.technologyIds || []).map(String).filter(Boolean),
            applicationIds: (e.applicationIds || []).map(String).filter(Boolean),
          })),
      };

      if (isEditing) {
        await adminApi.updateProduct(id, data);
        addNotification('Cập nhật sản phẩm thành công');
      } else {
        await adminApi.createProduct(data);
        addNotification('Thêm sản phẩm thành công');
      }
      clearDraft();
      navigate('/products');
    } catch (error) {
      addNotification(error.response?.data?.message || 'Có lỗi xảy ra', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTDSUpload = async (file) => {
    setUploadingTDS(true);
    try {
      const res = await adminApi.uploadPDF(file);
      const url = res?.data?.data?.url;
      if (url) {
        setFormData((prev) => ({ ...prev, tdsUrl: url }));
        addNotification('Upload TDS thành công');
      }
    } catch (error) {
      addNotification(error?.response?.data?.message || 'Upload TDS thất bại', 'error');
    } finally {
      setUploadingTDS(false);
    }
  };

  if (loading) {
    return (
      <>
        <HeaderWithBreadcrumb
          title={isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
          backTo="/products"
          backLabel="Danh sách sản phẩm"
        />
        <div className="p-4">
          <div className="card p-4 space-y-5">
            {/* Row: SKU + Tên */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Skeleton variant="rect" height={10} width="20%" className="mb-1" />
                <Skeleton variant="rect" height={36} width="100%" />
              </div>
              <div className="space-y-1.5">
                <Skeleton variant="rect" height={10} width="30%" className="mb-1" />
                <Skeleton variant="rect" height={36} width="100%" />
              </div>
            </div>

            {/* Tên EN */}
            <div className="space-y-1.5">
              <Skeleton variant="rect" height={10} width="25%" className="mb-1" />
              <Skeleton variant="rect" height={36} width="100%" />
            </div>

            {/* Ngành hàng + Danh mục */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Skeleton variant="rect" height={10} width="30%" className="mb-1" />
                <Skeleton variant="rect" height={36} width="100%" />
              </div>
              <div className="space-y-1.5">
                <Skeleton variant="rect" height={10} width="25%" className="mb-1" />
                <Skeleton variant="rect" height={36} width="100%" />
              </div>
            </div>

            {/* Product line */}
            <div className="space-y-1.5">
              <Skeleton variant="rect" height={10} width="25%" className="mb-1" />
              <Skeleton variant="rect" height={36} width="100%" />
            </div>

            {/* Thông số kỹ thuật */}
            <div className="space-y-2">
              <Skeleton variant="rect" height={10} width="30%" className="mb-2" />
              <Skeleton.Table rows={4} columns={5} />
            </div>

            {/* Mô tả 2 cột */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Skeleton variant="rect" height={10} width="35%" className="mb-1" />
                <Skeleton variant="rect" height={120} width="100%" rounded />
              </div>
              <div className="space-y-1.5">
                <Skeleton variant="rect" height={10} width="40%" className="mb-1" />
                <Skeleton variant="rect" height={120} width="100%" rounded />
              </div>
            </div>

            {/* Ứng dụng sản phẩm */}
            <div className="space-y-2">
              <Skeleton variant="rect" height={12} width="40%" className="mb-2" />
              <Skeleton.Editor rows={2} />
            </div>

            {/* TDS File */}
            <div className="space-y-2">
              <Skeleton variant="rect" height={10} width="25%" className="mb-2" />
              <Skeleton variant="card" height={80} width="100%" />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2 border-t">
              <Skeleton variant="rect" height={36} width={100} rounded />
              <Skeleton variant="rect" height={36} width={120} rounded />
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title={isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'} description="Quản lý sản phẩm" url="/products" />
      <HeaderWithBreadcrumb
        title={isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        backTo="/products"
        backLabel="Danh sách sản phẩm"
      />
      {loadedFromDraft && (
        <div className="px-4 pt-3 max-w-4xl">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-3 py-2 flex items-center justify-between text-xs">
            <span>
              Đã khôi phục bản nháp chưa lưu.{' '}
              <button
                type="button"
                onClick={() => {
                  clearDraft();
                  setFormData({ ...emptyForm });
                }}
                className="underline font-medium hover:text-amber-900"
              >
                Bắt đầu lại
              </button>
            </span>
            <button
              type="button"
              onClick={() => clearDraft()}
              className="text-amber-700 hover:text-amber-900"
              aria-label="Đóng thông báo"
            >
              <FiX size={14} />
            </button>
          </div>
        </div>
      )}
      <div className="p-4 pt-3">
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Code */}
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">
                Mã sản phẩm (SKU)
              </label>
              <input
                type="text"
                value={formData.productCode}
                onChange={(e) => setFormData({ ...formData, productCode: e.target.value.toUpperCase() })}
                className="input-field"
                placeholder="VD: M130335"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Mã SKU duy nhất. Tự động uppercase.
              </p>
            </div>

            {/* Tên sản phẩm */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="input-field"
                  placeholder="Tên tiếng Việt"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Tên tiếng Anh
                </label>
                <input
                  type="text"
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  className="input-field"
                  placeholder="English name (tùy chọn)"
                />
              </div>
            </div>

            {/* Phân cấp: Industries (multi) + Product Line (dependent on first industry) */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Ngành hàng
                </label>
                <MultiIndustrySelect
                  items={mainTrees}
                  selected={formData.industries || []}
                  onChange={(ids) => setFormData({ ...formData, industries: ids })}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Có thể chọn nhiều ngành nếu sản phẩm phục vụ nhiều lĩnh vực.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Danh mục sản phẩm
                </label>
                <MultiProductLineSelect
                  items={categories}
                  selected={formData.productLines || []}
                  onChange={(ids) => setFormData({ ...formData, productLines: ids })}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Danh mục sản phẩm. Sản phẩm có thể thuộc nhiều danh mục.
                </p>
              </div>
            </div>

            {/* Markets table */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-800">
                Thị trường ứng dụng
              </label>
              <p className="text-[10px] text-gray-500 mb-2">
                Tick checkbox để kích hoạt thị trường, sau đó chọn công nghệ &amp; ứng dụng ở cột bên phải.
              </p>
              <MarketAppsTechsPanel
                markets={marketTrees}
                entries={formData.marketEntries || []}
                onChange={handleMarketEntriesChange}
              />
            </div>

            {/* Giá & Trạng thái */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Hiển thị giá
                </label>
                <select
                  value={formData.priceVisible ? 'price' : 'contact'}
                  onChange={(e) => {
                    const showPrice = e.target.value === 'price';
                    setFormData({ ...formData, priceVisible: showPrice });
                  }}
                  className="input-field"
                >
                  <option value="price">Hiển thị giá</option>
                  <option value="contact">Liên hệ</option>
                </select>
              </div>
              {formData.priceVisible && (
                <div>
                  <label className="block text-xs font-medium mb-1 text-gray-700">
                    Giá (VND)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) || 0 })}
                    className="input-field"
                    min={0}
                    placeholder="Nhập giá sản phẩm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Hiển thị trên web
                </label>
                <select
                  value={formData.webStatus === 'published' ? 'show' : 'hide'}
                  onChange={(e) => {
                    const status = e.target.value === 'show' ? 'published' : 'draft';
                    setFormData({ ...formData, webStatus: status });
                  }}
                  className="input-field"
                >
                  <option value="show">Hiện</option>
                  <option value="hide">Ẩn</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  value={formData.displayOrder ?? 0}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      displayOrder: Number(e.target.value) || 0,
                    })
                  }
                  className="input-field"
                  placeholder="0"
                />
              </div>
            </div>

            {/* Giao diện trang chủ */}
            <div className="border border-slate-300 rounded-lg p-3 bg-slate-50/30">
              <h3 className="text-xs font-semibold text-slate-700 mb-3">Hiển thị trang chủ</h3>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured === true}
                    onChange={(e) =>
                      setFormData({ ...formData, isFeatured: e.target.checked })
                    }
                    className="rounded w-4 h-4"
                  />
                  <span className="text-xs text-slate-700">
                    Sản phẩm nổi bật
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.isNew === true}
                    onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                    className="rounded w-4 h-4"
                  />
                  <span className="text-xs text-slate-700">
                    Sản phẩm mới
                  </span>
                </label>
              </div>
            </div>

            {/* Thông số kỹ thuật */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-gray-700">Thông số kỹ thuật</h3>
                <button
                  type="button"
                  onClick={() => navigate('/products/columns', { state: { from: window.location.pathname + window.location.search } })}
                  className="text-[10px] text-primary hover:underline"
                >
                  Quản lý cột
                </button>
              </div>
              {columns.length > 0 ? (
                <SpecsTablePanel
                  columns={columns}
                  formData={formData}
                  setFormData={setFormData}
                />
              ) : (
                <div className="rounded-lg border border-dashed border-gray-300 px-4 py-5 text-xs text-gray-500">
                  Chưa có cột động. Các trường cũ vẫn có thể nhập bên dưới.
                </div>
              )}
              
            </div>

            {/* Mô tả — 2 cột trái/phải */}
            <div className="flex gap-4">
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-medium mb-1 text-gray-700">Mô tả (tiếng Việt)</label>
                <RichEditor
                  value={formData.description}
                  onChange={(value) => setFormData({ ...formData, description: value })}
                  placeholder="Nhập mô tả sản phẩm (tiếng Việt)..."
                />
              </div>
              <div className="border-l border-gray-200" />
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-medium mb-1 text-gray-700">Mô tả (tiếng Anh)</label>
                <RichEditor
                  value={formData.descriptionEn}
                  onChange={(value) => setFormData({ ...formData, descriptionEn: value })}
                  placeholder="English description (optional)"
                />
              </div>
            </div>

            {/* Applications — list of structured entries */}
            <ApplicationEditor
              items={formData.applications || []}
              onChange={(next) => setFormData({ ...formData, applications: next })}
            />

            {/* Properties / Đặc tính (song ngữ) */}
            <div>
              <label className="block text-xs font-semibold mb-1 text-gray-700">
                Properties / Đặc tính (VI / EN)
              </label>
              <p className="text-[10px] text-gray-500 mb-2">
                Mỗi dòng là một đặc tính hiển thị trên trang chi tiết sản phẩm. Nếu để trống tiếng Anh, client sẽ dùng lại tiếng Việt.
              </p>
              <div className="grid md:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium mb-1 text-gray-600">
                    Tiếng Việt
                  </label>
                  <textarea
                    rows={5}
                    value={formData.benefits || ''}
                    onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                    className="input-field text-xs"
                    placeholder={'Cải thiện độ cứng\nĐộ bóng tốt'}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1 text-gray-600">
                    English
                  </label>
                  <textarea
                    rows={5}
                    value={formData.benefitsEn || ''}
                    onChange={(e) => setFormData({ ...formData, benefitsEn: e.target.value })}
                    className="input-field text-xs"
                    placeholder={'Improves hardness\nGood gloss'}
                  />
                </div>
              </div>
            </div>

            {/* TDS File — thiết kế lớn hơn */}
            <div>
              <label className="block text-xs font-medium mb-2 text-gray-700">File TDS (PDF)</label>
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                <div className="flex items-start gap-4">
                  {/* Icon / preview trạng thái */}
                  <div className={`flex-shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center ${formData.tdsUrl ? 'bg-blue-50' : 'bg-gray-100'}`}>
                    <FiFile size={24} className={formData.tdsUrl ? 'text-blue-500' : 'text-gray-400'} />
                    {formData.tdsUrl && <span className="text-[9px] text-blue-500 font-medium mt-0.5">PDF</span>}
                  </div>

                  {/* Thông tin file */}
                  <div className="flex-1 min-w-0">
                    {formData.tdsUrl ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <a
                            href={formData.tdsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium truncate max-w-xs"
                          >
                            {formData.tdsUrl.split('/').pop()}
                          </a>
                          <button
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, tdsUrl: '' }))}
                            className="text-red-400 hover:text-red-600 transition-colors"
                            title="Xóa file"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                        <a
                          href={formData.tdsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary flex items-center gap-1 text-xs w-fit"
                        >
                          <FiExternalLink size={12} />
                          Xem / Tải file
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">Chưa có file TDS</p>
                        <p className="text-[10px] text-gray-300">Hỗ trợ định dạng PDF</p>
                      </div>
                    )}
                  </div>

                  {/* Nút upload */}
                  <label className="btn-secondary flex items-center gap-1.5 text-xs cursor-pointer flex-shrink-0">
                    <FiUpload size={14} />
                    {uploadingTDS ? 'Đang upload...' : 'Upload PDF'}
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleTDSUpload(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {/* URL input */}
                <div className="mt-3">
                  <input
                    type="url"
                    value={formData.tdsUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, tdsUrl: e.target.value }))}
                    className="input-field text-xs"
                    placeholder="Hoặc dán link PDF vào đây"
                  />
                </div>
              </div>
            </div>

            {/* Trạng thái */}
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">Đang hoạt động</span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center pt-4 border-t">
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <FiArrowLeft size={16} />
                Quay lại
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                <FiSave size={16} />
                {saving ? 'Đang lưu...' : isEditing ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ProductForm;