import { useState } from 'react';
import {
  FiImage,
  FiCpu,
  FiPackage,
  FiTrash2,
  FiChevronDown,
  FiChevronUp,
  FiUpload,
  FiLink,
  FiExternalLink,
  FiList,
  FiArrowUp,
  FiArrowDown,
} from 'react-icons/fi';
import RichEditor from '../components/RichEditor';
import ImageUploadField from '../components/ImageUploadField';

export const emptySpecification = {
  key: '',
  value: '',
  valueEn: '',
  unit: '',
  order: 0,
};

/**
 * Editable card for a sub-document (technology / application).
 * Shared between MarketTree and MainTree editors.
 */
export const emptySubDoc = {
  title: '',
  titleEn: '',
  description: '',
  descriptionEn: '',
  imageUrl: '',
  order: 0,
  isActive: true,
  linkToMainTree: null,
  linkCustomUrl: '',
  specifications: [],
  productLines: [],
  applications: [],
};

export const emptyApplication = {
  ...emptySubDoc,
  productLineEntries: [],
  productEntries: [],
};

const SubDocEditorCard = ({
  item,
  index,
  kind,
  onUpdate,
  onRemove,
  onUploadImage,
  uploadingImage,
  availableMainTrees,
  availableCategories = [],
  allProducts = [],
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Icon = kind === 'technologies' ? FiCpu : FiPackage;

  return (
    <div className="border border-gray-200 rounded-lg p-3 bg-gray-50/40">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt=""
              className="w-8 h-8 rounded object-cover border flex-shrink-0"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-8 h-8 rounded bg-gray-100 text-gray-400 flex items-center justify-center flex-shrink-0">
              <Icon size={14} />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-semibold text-gray-700 truncate">
              #{index + 1} {item.title || '(Chưa đặt tên)'}
            </div>
            {item.titleEn && (
              <div className="text-[10px] text-gray-400 truncate">
                {item.titleEn}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
            title={expanded ? 'Thu gọn' : 'Mở rộng'}
          >
            {expanded ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100"
            title="Xóa"
          >
            <FiTrash2 size={12} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-gray-200 pt-3">
          <div className="grid md:grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                Tiêu đề <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={item.title}
                onChange={(e) => onUpdate({ ...item, title: e.target.value })}
                className="input-field text-xs"
                placeholder={kind === 'technologies' ? 'VD: Công nghệ chống thấm' : 'VD: Sơn lót nội thất'}
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                Tiêu đề tiếng Anh
              </label>
              <input
                type="text"
                value={item.titleEn}
                onChange={(e) => onUpdate({ ...item, titleEn: e.target.value })}
                className="input-field text-xs"
                placeholder="English title"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
              Mô tả
            </label>
            <RichEditor
              value={item.description}
              onChange={(value) => onUpdate({ ...item, description: value })}
              placeholder="Mô tả..."
              minHeight={100}
            />
          </div>
          <div>
            <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
              Mô tả tiếng Anh
            </label>
            <RichEditor
              value={item.descriptionEn}
              onChange={(value) => onUpdate({ ...item, descriptionEn: value })}
              placeholder="English description"
              minHeight={100}
            />
          </div>

          <div>
            <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
              Hình ảnh
            </label>
            <ImageUploadField
              compact
              value={item.imageUrl || ''}
              onChange={(url) => onUpdate({ ...item, imageUrl: url })}
              onUpload={onUploadImage}
              uploading={uploadingImage}
            />
          </div>

          <div className="flex items-center gap-3">
            <div>
              <label className="block text-[10px] font-medium mb-0.5 text-gray-700">
                Thứ tự
              </label>
              <input
                type="number"
                value={item.order ?? 0}
                onChange={(e) =>
                  onUpdate({ ...item, order: Number(e.target.value) || 0 })
                }
                className="input-field w-20 text-xs"
              />
            </div>
            <label className="flex items-center gap-1 cursor-pointer select-none mt-3.5">
              <input
                type="checkbox"
                checked={item.isActive !== false}
                onChange={(e) => onUpdate({ ...item, isActive: e.target.checked })}
                className="rounded w-3 h-3"
              />
              <span className="text-[10px] font-medium">Hiển thị</span>
            </label>
          </div>

          <div className="border-t border-gray-100 pt-2 mt-2">
            <div className="flex items-center gap-1 mb-1.5">
              <FiLink size={11} className="text-gray-500" />
              <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
                Link tiếp tục đến cây ngành sản phẩm
              </span>
            </div>
            <div className="grid md:grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-medium mb-0.5 text-gray-600">
                  Chọn cây ngành sản phẩm
                </label>
                <select
                  value={item.linkToMainTree || ''}
                  onChange={(e) =>
                    onUpdate({ ...item, linkToMainTree: e.target.value || null })
                  }
                  className="input-field text-[10px]"
                >
                  <option value="">-- Không chọn --</option>
                  {(availableMainTrees || []).map((mt) => (
                    <option key={mt._id} value={mt._id}>
                      {mt.name}
                      {mt.nameEn ? ` / ${mt.nameEn}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-medium mb-0.5 text-gray-600 flex items-center gap-1">
                  <FiExternalLink size={10} />
                  URL tuỳ chỉnh
                </label>
                <input
                  type="text"
                  value={item.linkCustomUrl || ''}
                  onChange={(e) =>
                    onUpdate({ ...item, linkCustomUrl: e.target.value })
                  }
                  className="input-field text-[10px]"
                  placeholder="https://... hoặc /duong-dan"
                />
              </div>
            </div>
            {(item.linkToMainTree || item.linkCustomUrl) && (
              <p className="text-[9px] text-gray-400 mt-1">
                {item.linkCustomUrl
                  ? 'URL tuỳ chỉnh sẽ được ưu tiên khi hiển thị.'
                  : 'Click vào cây ngành sản phẩm sẽ chuyển đến trang chi tiết.'}
              </p>
            )}
          </div>

          {kind === 'technologies' && (
            <>
              <ProductLinesSelector
                selectedLines={item.productLines || []}
                availableCategories={availableCategories}
                onChange={(next) => onUpdate({ ...item, productLines: next })}
              />
              
              <ApplicationsEditor
                applications={item.applications || []}
                onChange={(next) => onUpdate({ ...item, applications: next })}
                selectedProductLines={item.productLines || []}
                availableCategories={availableCategories}
                allProducts={allProducts}
                defaultExpanded={!!item._new}
              />
              
              <SpecificationsEditor
                specifications={item.specifications || []}
                onChange={(next) => onUpdate({ ...item, specifications: next })}
                defaultExpanded={!!item._new}
              />
            </>
          )}

          {kind === 'applications' && (
            <ApplicationProductLinesEditor
              entries={item.productLineEntries || []}
              availableCategories={availableCategories}
              onChange={(next) =>
                onUpdate({ ...item, productLineEntries: next })
              }
            />
          )}
        </div>
      )}
    </div>
  );
};

const SpecificationsEditor = ({
  specifications,
  onChange,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(
    defaultExpanded || (specifications || []).length > 0
  );
  const specs = specifications || [];

  const updateSpec = (idx, patch) => {
    const next = specs.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onChange(next);
  };

  const addSpec = () => {
    onChange([...specs, { ...emptySpecification, order: specs.length }]);
  };

  const removeSpec = (idx) => {
    onChange(specs.filter((_, i) => i !== idx));
  };

  const moveSpec = (idx, direction) => {
    const next = [...specs];
    const target = idx + direction;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    next.forEach((s, i) => {
      s.order = i;
    });
    onChange(next);
  };

  return (
    <div className="border-t border-gray-100 pt-2 mt-2">
      <div className="flex items-center justify-between mb-1.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1 text-[10px] font-semibold text-gray-600 uppercase tracking-wide hover:text-primary transition-colors"
        >
          <FiList size={11} className="text-gray-500" />
          Thông số kỹ thuật ({specs.length})
          {expanded ? (
            <FiChevronUp size={10} className="ml-0.5" />
          ) : (
            <FiChevronDown size={10} className="ml-0.5" />
          )}
        </button>
        {expanded && (
          <button
            type="button"
            onClick={addSpec}
            className="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
          >
            + Thêm thông số
          </button>
        )}
      </div>
      {expanded && (
        <div className="space-y-1.5">
          {specs.length === 0 ? (
            <p className="text-[10px] text-gray-400 italic py-2">
              Chưa có thông số. Bấm "+ Thêm thông số" để bắt đầu.
            </p>
          ) : (
            <>
              <div className="hidden md:grid md:grid-cols-12 gap-1 text-[9px] font-medium text-gray-500 uppercase tracking-wide px-0.5">
                <div className="col-span-4">Tên thông số</div>
                <div className="col-span-3">Giá trị (VN)</div>
                <div className="col-span-3">Giá trị (EN)</div>
                <div className="col-span-1">Đơn vị</div>
                <div className="col-span-1 text-right">Thao tác</div>
              </div>
              {specs.map((spec, idx) => (
                <div
                  key={spec._id || `new-${idx}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-1.5 items-start bg-white border border-gray-100 rounded p-2"
                >
                  <div className="md:col-span-4">
                    <label className="md:hidden block text-[9px] font-medium mb-0.5 text-gray-500 uppercase tracking-wide">
                      Tên thông số
                    </label>
                    <input
                      type="text"
                      value={spec.key}
                      onChange={(e) => updateSpec(idx, { key: e.target.value })}
                      className="input-field text-[11px]"
                      placeholder="VD: Công suất"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="md:hidden block text-[9px] font-medium mb-0.5 text-gray-500 uppercase tracking-wide">
                      Giá trị (VN)
                    </label>
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => updateSpec(idx, { value: e.target.value })}
                      className="input-field text-[11px]"
                      placeholder="2200"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="md:hidden block text-[9px] font-medium mb-0.5 text-gray-500 uppercase tracking-wide">
                      Giá trị (EN)
                    </label>
                    <input
                      type="text"
                      value={spec.valueEn}
                      onChange={(e) =>
                        updateSpec(idx, { valueEn: e.target.value })
                      }
                      className="input-field text-[11px]"
                      placeholder="2200"
                    />
                  </div>
                  <div className="md:col-span-1">
                    <label className="md:hidden block text-[9px] font-medium mb-0.5 text-gray-500 uppercase tracking-wide">
                      Đơn vị (Unit)
                    </label>
                    <input
                      type="text"
                      value={spec.unit}
                      onChange={(e) => updateSpec(idx, { unit: e.target.value })}
                      className="input-field text-[11px]"
                      placeholder="W"
                    />
                  </div>
                  <div className="md:col-span-1 flex md:justify-end items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveSpec(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-gray-400 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Lên"
                    >
                      <FiArrowUp size={10} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSpec(idx, 1)}
                      disabled={idx === specs.length - 1}
                      className="p-1 text-gray-400 hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Xuống"
                    >
                      <FiArrowDown size={10} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSpec(idx)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                      title="Xóa"
                    >
                      <FiTrash2 size={10} />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

const ProductLinesSelector = ({ selectedLines, availableCategories, onChange }) => {
  const [expanded, setExpanded] = useState(false);

  const handleToggle = (catId) => {
    const current = selectedLines || [];
    if (current.includes(catId)) {
      onChange(current.filter((id) => id !== catId));
    } else {
      onChange([...current, catId]);
    }
  };

  return (
    <div className="border-t border-gray-100 pt-2 mt-2">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-[10px] font-semibold text-gray-600 uppercase tracking-wide hover:text-gray-800 transition-colors"
      >
        <FiList size={11} />
        <span>Chọn Product Lines (Categories)</span>
        {expanded ? <FiChevronUp size={10} /> : <FiChevronDown size={10} />}
        <span className="ml-1 text-blue-600">({(selectedLines || []).length})</span>
      </button>

      {expanded && (
        <div className="mt-2 border border-gray-200 rounded-lg bg-gray-50 p-2 max-h-60 overflow-y-auto">
          {availableCategories.length === 0 ? (
            <p className="text-[10px] text-gray-400">Không có Product Line nào</p>
          ) : (
            <div className="space-y-1">
              {availableCategories.map((cat) => (
                <label
                  key={cat._id}
                  className="flex items-start gap-2 p-1.5 rounded hover:bg-white transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={(selectedLines || []).includes(cat._id)}
                    onChange={() => handleToggle(cat._id)}
                    className="mt-0.5 rounded w-3 h-3"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-medium text-gray-800">
                      {cat.name}
                    </div>
                    {cat.nameEn && (
                      <div className="text-[9px] text-gray-500">{cat.nameEn}</div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ApplicationProductLinesEditor = ({
  entries,
  availableCategories,
  onChange,
}) => {
  const list = Array.isArray(entries) ? entries : [];
  const usedIds = new Set(list.map((entry) => String(entry.productLineId)));
  const candidates = (availableCategories || []).filter(
    (cat) => !usedIds.has(String(cat._id))
  );

  const updateEntry = (productLineId, patch) => {
    onChange(
      list.map((entry) =>
        String(entry.productLineId) === String(productLineId)
          ? { ...entry, ...patch }
          : entry
      )
    );
  };

  return (
    <div className="border-t border-gray-100 pt-2 mt-2">
      <div className="flex items-center gap-1 mb-1.5">
        <FiList size={11} className="text-gray-500" />
        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
          Product Lines của ứng dụng ({list.length})
        </span>
      </div>
      {candidates.length > 0 && (
        <select
          value=""
          onChange={(e) => {
            const value = e.target.value;
            e.target.value = '';
            if (!value) return;
            onChange([
              ...list,
              { productLineId: value, description: '', descriptionEn: '' },
            ]);
          }}
          className="input-field text-[10px] w-full mb-2"
        >
          <option value="">-- Chọn Product Line để thêm --</option>
          {candidates.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
              {cat.nameEn ? ` / ${cat.nameEn}` : ''}
            </option>
          ))}
        </select>
      )}
      {list.length === 0 ? (
        <p className="text-[10px] text-gray-400 italic">
          Chưa gắn Product Line nào cho ứng dụng này.
        </p>
      ) : (
        <div className="space-y-1.5">
          {list.map((entry, idx) => {
            const cat = (availableCategories || []).find(
              (c) => String(c._id) === String(entry.productLineId)
            );
            return (
              <div
                key={String(entry.productLineId) || `pl-${idx}`}
                className="border border-gray-100 rounded bg-white p-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-gray-800 truncate">
                      {cat?.name || `Product Line #${entry.productLineId}`}
                    </div>
                    {cat?.nameEn && (
                      <div className="text-[9px] text-gray-400 truncate">
                        {cat.nameEn}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        list.filter(
                          (e) =>
                            String(e.productLineId) !==
                            String(entry.productLineId)
                        )
                      )
                    }
                    className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100 flex-shrink-0"
                    title="Bỏ Product Line"
                  >
                    <FiTrash2 size={10} />
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-1.5 mt-1.5">
                  <input
                    type="text"
                    value={entry.description || ''}
                    onChange={(e) =>
                      updateEntry(entry.productLineId, {
                        description: e.target.value,
                      })
                    }
                    className="input-field text-[10px]"
                    placeholder={cat?.description || 'Mô tả ngắn (tuỳ chọn)'}
                  />
                  <input
                    type="text"
                    value={entry.descriptionEn || ''}
                    onChange={(e) =>
                      updateEntry(entry.productLineId, {
                        descriptionEn: e.target.value,
                      })
                    }
                    className="input-field text-[10px]"
                    placeholder={cat?.descriptionEn || 'Short description (EN)'}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ApplicationsEditor = ({
  applications,
  onChange,
  selectedProductLines,
  availableCategories,
  allProducts,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded || applications.length > 0);

  const addApp = () => {
    onChange([...applications, { title: '', titleEn: '', order: applications.length }]);
  };

  const updateApp = (idx, next) => {
    const copy = [...applications];
    copy[idx] = next;
    onChange(copy);
  };

  const removeApp = (idx) => {
    onChange(applications.filter((_, i) => i !== idx));
  };

  // Build preview tree
  const previewTree = () => {
    if (selectedProductLines.length === 0) return [];
    const lines = availableCategories.filter((c) => selectedProductLines.includes(c._id));
    return lines.map((line) => {
      const products = allProducts.filter((p) =>
        (p.productLines || []).some((pl) => (pl._id || pl) === line._id)
      );
      return { line, products };
    });
  };

  return (
    <div className="border-t border-gray-100 pt-2 mt-2">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-[10px] font-semibold text-gray-600 uppercase tracking-wide hover:text-gray-800 transition-colors"
      >
        <FiPackage size={11} />
        <span>Ứng dụng</span>
        {expanded ? <FiChevronUp size={10} /> : <FiChevronDown size={10} />}
        <span className="ml-1 text-blue-600">({applications.length})</span>
      </button>

      {expanded && (
        <div className="mt-2 space-y-2">
          {/* Preview Tree */}
          {selectedProductLines.length > 0 && (
            <div className="border border-blue-200 rounded-lg bg-blue-50 p-2 text-[10px]">
              <div className="font-semibold text-blue-800 mb-1">Preview: Cây ngành → Product Line → SKU</div>
              <div className="space-y-1 text-gray-700">
                {previewTree().map(({ line, products }) => (
                  <div key={line._id} className="pl-2 border-l-2 border-blue-300">
                    <div className="font-medium text-blue-900">→ {line.name}</div>
                    {products.length > 0 ? (
                      <div className="pl-3 space-y-0.5 mt-0.5">
                        {products.map((p) => (
                          <div key={p._id} className="text-gray-600">
                            • {p.name} {p.sku ? `(${p.sku})` : ''}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="pl-3 text-gray-400 text-[9px]">Chưa có sản phẩm</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Applications list */}
          <div className="space-y-1.5">
            {applications.map((app, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg bg-white p-2">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-semibold text-gray-700">Ứng dụng #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeApp(idx)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <FiTrash2 size={11} />
                  </button>
                </div>
                <div className="grid gap-2">
                  <input
                    type="text"
                    value={app.title || ''}
                    onChange={(e) => updateApp(idx, { ...app, title: e.target.value })}
                    placeholder="Tiêu đề"
                    className="input-field text-[10px]"
                  />
                  <input
                    type="text"
                    value={app.titleEn || ''}
                    onChange={(e) => updateApp(idx, { ...app, titleEn: e.target.value })}
                    placeholder="Title (EN)"
                    className="input-field text-[10px]"
                  />
                  <input
                    type="number"
                    value={app.order ?? 0}
                    onChange={(e) => updateApp(idx, { ...app, order: Number(e.target.value) || 0 })}
                    placeholder="Thứ tự"
                    className="input-field text-[10px] w-20"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addApp}
            className="flex items-center gap-1 text-[10px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            <FiList size={10} />
            <span>Thêm ứng dụng</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default SubDocEditorCard;