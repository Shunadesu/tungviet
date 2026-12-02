import { useEffect, useMemo, useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiFile,
  FiUpload,
  FiSearch,
  FiX,
  FiStar,
  FiArrowUp,
} from 'react-icons/fi';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import Skeleton from '../../components/Skeleton';
import {
  useAdminStore,
  useAdminStoreEntity,
  useEntitySelection,
  useNotification,
} from '../../hooks/useAdminStore';

const LEGACY_COLUMNS = [
  { key: 'softeningPoint', name: 'Điểm làm mềm', nameEn: 'Softening Point', order: 1 },
  { key: 'acidValue', name: 'Chỉ số axit', nameEn: 'Acid Value', order: 2 },
  { key: 'color', name: 'Màu sắc', nameEn: 'Color', order: 3 },
];

const formatPrice = (price) => {
  if (typeof price !== 'number' || price <= 0) return '—';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(price);
};

const ProductList = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const { addNotification: notifyError } = useNotification();

  const products = useAdminStoreEntity('products');
  const mainTrees = useAdminStoreEntity('mainTrees');
  const ui = useAdminStore((s) => s.ui);
  const openConfirm = useAdminStore((s) => s.ui.openConfirm);
  const { selectedIds, toggleOne, clearSelection, setSelected } =
    useEntitySelection('products');

  const filters = ui.filters.products || {};
  const search = filters.search || '';
  const filterMainTree = filters.mainTree || '';
  const filterWebStatus = filters.webStatus || '';
  const filterFeatured = filters.featured || '';

  const setFilter = useCallback(
    (partial) => ui.setFilter('products', partial),
    [ui]
  );

  const productColumns = useAdminStoreEntity('productColumns');
  const columns = useMemo(() => {
    const items = productColumns.allItems.filter((c) => c.isActive !== false);
    return items.length > 0
      ? items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      : LEGACY_COLUMNS;
  }, [productColumns.allItems]);

  // Load data on mount — tải toàn bộ catalog để admin có thể chọn sản phẩm nổi bật.
  const loadedRef = useRef(false);
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    products.fetchAll({ limit: 500 });
    mainTrees.fetchAll();
    productColumns.fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refetch when server-side filter changes
  const prevMainTree = useRef(filterMainTree);
  const prevWebStatus = useRef(filterWebStatus);
  const prevFeatured = useRef(filterFeatured);
  useEffect(() => {
    if (
      filterMainTree !== prevMainTree.current ||
      filterWebStatus !== prevWebStatus.current ||
      filterFeatured !== prevFeatured.current
    ) {
      prevMainTree.current = filterMainTree;
      prevWebStatus.current = filterWebStatus;
      prevFeatured.current = filterFeatured;
      const params = { limit: 500 };
      if (filterMainTree) params.industries = filterMainTree;
      if (filterWebStatus) params.webStatus = filterWebStatus;
      if (filterFeatured) params.featured = filterFeatured;
      products.invalidateList();
      products.fetchAll(params);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterMainTree, filterWebStatus, filterFeatured]); // products.invalidateList/fetchAll are stable store methods

  const mainTreeById = useMemo(() => {
    const map = new Map();
    for (const t of mainTrees.allItems) map.set(String(t._id), t);
    return map;
  }, [mainTrees.allItems]);

  const filtered = useMemo(() => {
    let list = products.allItems;
    if (filterMainTree) {
      list = list.filter((p) => {
        const industries = Array.isArray(p.industries) ? p.industries : [];
        return industries.some((ind) => {
          const id = typeof ind === 'object' ? ind?._id : ind;
          return String(id) === filterMainTree;
        });
      });
    }
    if (filterWebStatus) {
      list = list.filter((p) => p.webStatus === filterWebStatus);
    }
    if (filterFeatured) {
      const wantFeatured = filterFeatured === 'true';
      list = list.filter((p) => (p.isFeatured === true) === wantFeatured);
    }
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.nameEn?.toLowerCase().includes(q) ||
        p.productCode?.toLowerCase().includes(q)
    );
  }, [products.allItems, search, filterMainTree, filterWebStatus, filterFeatured]);

  const handleDelete = useCallback(
    (id) => {
      openConfirm({
        title: 'Xóa sản phẩm',
        message: 'Bạn có chắc muốn xóa sản phẩm này?',
        confirmText: 'Xóa',
        confirmStyle: 'danger',
        onConfirm: async () => {
          try {
            await products.remove(id);
            addNotification('Xóa sản phẩm thành công');
            clearSelection();
          } catch {
            addNotification('Có lỗi xảy ra', 'error');
          }
        },
      });
    },
    [openConfirm, products, addNotification, clearSelection]
  );

  const handleDeleteSelected = useCallback(async () => {
    if (selectedIds.length === 0) return;
    openConfirm({
      title: 'Xóa hàng loạt',
      message: `Xóa ${selectedIds.length} sản phẩm đã chọn? Hành động này không thể hoàn tác.`,
      confirmText: 'Xóa',
      confirmStyle: 'danger',
      onConfirm: async () => {
        try {
          await products.removeMany(selectedIds);
          addNotification(`Đã xóa ${selectedIds.length} sản phẩm`);
          clearSelection();
        } catch {
          addNotification('Có lỗi xảy ra khi xóa nhiều', 'error');
        }
      },
    });
  }, [selectedIds, openConfirm, products, addNotification, clearSelection]);

  const toggleAll = useCallback(() => {
    if (selectedIds.length === filtered.length) {
      clearSelection();
    } else {
      setSelected(filtered.map((p) => p._id));
    }
  }, [selectedIds, filtered, clearSelection, setSelected]);

  // ── Sản phẩm nổi bật ────────────────────────────────────────────

  /**
   * Bật/tắt cờ nổi bật cho một sản phẩm (optimistic + rollback khi lỗi).
   *
   * Dùng bulk-update để thứ tự hiển thị được chuẩn hoá lại 1..N:
   * bật mới → xếp vào cuối danh sách; bỏ nổi bật → phần còn lại được đánh số lại.
   */
  const handleToggleFeatured = useCallback(
    async (product) => {
      const next = product.isFeatured !== true;
      const previous = product.isFeatured === true;
      // Optimistic: cập nhật cache ngay để UI phản hồi tức thì.
      products.setItem(product._id, { ...product, isFeatured: next });
      try {
        await products.bulkUpdate([product._id], { isFeatured: next });
        addNotification(
          next
            ? `Đã đánh dấu "${product.name}" là sản phẩm nổi bật`
            : `Đã bỏ đánh dấu nổi bật cho "${product.name}"`
        );
        products.invalidateList();
        products.fetchAll({ limit: 500 });
      } catch {
        products.setItem(product._id, { ...product, isFeatured: previous });
        addNotification('Có lỗi xảy ra', 'error');
      }
    },
    [products, addNotification]
  );

  /**
   * Lưu vị trí hiển thị của sản phẩm nổi bật.
   *
   * Giá trị nhập là VỊ TRÍ trong danh sách nổi bật (1 = hiển thị đầu tiên).
   * Server sắp lại và đánh số lại toàn bộ danh sách nên thứ tự luôn khớp
   * với những gì admin nhìn thấy trong bảng.
   */
  const handleSaveOrder = useCallback(
    async (product, rawValue) => {
      const position = Math.max(1, parseInt(rawValue, 10) || 1);
      if (position === (product.displayOrder ?? 0)) return;
      const previous = product.displayOrder ?? 0;
      products.setItem(product._id, { ...product, displayOrder: position });
      try {
        await products.bulkUpdate([product._id], { displayOrder: position });
        addNotification(`Đã lưu thứ tự hiển thị cho "${product.name}"`);
        products.invalidateList();
        products.fetchAll({ limit: 500 });
      } catch {
        products.setItem(product._id, { ...product, displayOrder: previous });
        addNotification('Có lỗi xảy ra', 'error');
      }
    },
    [products, addNotification]
  );

  /** Bulk: bật/tắt nổi bật cho các sản phẩm đang chọn. */
  const handleBulkFeatured = useCallback(
    async (isFeatured) => {
      if (selectedIds.length === 0) return;
      try {
        await products.bulkUpdate(selectedIds, { isFeatured });
        addNotification(
          `Đã ${isFeatured ? 'đánh dấu nổi bật' : 'bỏ đánh dấu nổi bật'} ${selectedIds.length} sản phẩm`
        );
        products.invalidateList();
        products.fetchAll({ limit: 500 });
        clearSelection();
      } catch {
        addNotification('Có lỗi xảy ra khi cập nhật', 'error');
      }
    },
    [selectedIds, products, addNotification, clearSelection]
  );

  /** Bulk: đưa các sản phẩm đang chọn lên đầu danh sách nổi bật. */
  const handleBulkMoveToTop = useCallback(async () => {
    if (selectedIds.length === 0) return;
    try {
      await products.bulkUpdate(selectedIds, { moveToTop: true });
      addNotification(
        `Đã đưa ${selectedIds.length} sản phẩm lên đầu danh sách nổi bật`
      );
      products.invalidateList();
      products.fetchAll({ limit: 500 });
      clearSelection();
    } catch {
      addNotification('Có lỗi xảy ra khi sắp xếp', 'error');
    }
  }, [selectedIds, products, addNotification, clearSelection]);

  const handleUploadTDS = (id) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        await useAdminStore.getState().products.update(id, { file });
        addNotification('Upload TDS thành công');
        products.invalidateList();
        products.fetchAll({ limit: 500 });
      } catch {
        addNotification('Upload thất bại', 'error');
      }
    };
    input.click();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO title="Sản phẩm" description="Quản lý sản phẩm" url="/products" />
      <Header title="Quản lý sản phẩm" />

      <div className="p-4">
        <div className="card">
          <div className="flex justify-between items-center mb-3 gap-2 flex-wrap">
            <h2 className="text-sm font-semibold">
              Danh sách sản phẩm ({filtered.length})
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={filterMainTree}
                onChange={(e) => setFilter({ mainTree: e.target.value })}
                className="input-field text-xs py-1.5 w-44"
              >
                <option value="">Tất cả ngành hàng</option>
                {mainTrees.allItems.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={filterWebStatus}
                onChange={(e) => setFilter({ webStatus: e.target.value })}
                className="input-field text-xs py-1.5 w-36"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="draft">Nháp</option>
                <option value="published">Đã xuất bản</option>
                <option value="archived">Lưu trữ</option>
              </select>
              <select
                value={filterFeatured}
                onChange={(e) => setFilter({ featured: e.target.value })}
                className="input-field text-xs py-1.5 w-36"
              >
                <option value="">Tất cả nổi bật</option>
                <option value="true">Chỉ nổi bật</option>
                <option value="false">Không nổi bật</option>
              </select>
              <div className="relative">
                <FiSearch
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Tìm tên, mã SKU..."
                  value={search}
                  onChange={(e) => setFilter({ search: e.target.value })}
                  className="input-field pl-8 pr-8 text-xs py-1.5 w-52"
                />
                {search && (
                  <button
                    onClick={() => setFilter({ search: '' })}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FiX size={12} />
                  </button>
                )}
              </div>
              {selectedIds.length > 0 && (
                <>
                  <button
                    onClick={() => handleBulkFeatured(true)}
                    className="btn-secondary flex items-center gap-1 text-xs"
                    title="Đánh dấu các sản phẩm đã chọn là sản phẩm nổi bật"
                  >
                    <FiStar size={14} />
                    Nổi bật ({selectedIds.length})
                  </button>
                  <button
                    onClick={() => handleBulkFeatured(false)}
                    className="btn-secondary flex items-center gap-1 text-xs"
                    title="Bỏ đánh dấu nổi bật cho các sản phẩm đã chọn"
                  >
                    <FiStar size={14} className="line-through" />
                    Bỏ nổi bật
                  </button>
                  <button
                    onClick={handleBulkMoveToTop}
                    className="btn-secondary flex items-center gap-1 text-xs"
                    title="Đưa các sản phẩm đã chọn lên đầu danh sách nổi bật"
                  >
                    <FiArrowUp size={14} />
                    Đưa lên đầu
                  </button>
                  <button
                    onClick={handleDeleteSelected}
                    className="btn-danger flex items-center gap-1 text-xs"
                  >
                    <FiTrash2 size={14} />
                    Xóa ({selectedIds.length})
                  </button>
                </>
              )}
              <button
                onClick={() => navigate('/products/new')}
                className="btn-primary flex items-center gap-1 text-xs"
              >
                <FiPlus size={14} />
                Thêm sản phẩm
              </button>
            </div>
          </div>

          {products.loading ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    <th className="px-2 py-2 w-10"><Skeleton variant="rect" height={12} width={12} rounded /></th>
                    <th className="px-2 py-2 text-left text-xs">Ảnh</th>
                    <th className="px-2 py-2 text-left text-xs">Mã SKU</th>
                    <th className="px-2 py-2 text-left text-xs min-w-[200px]">Tên sản phẩm</th>
                    <th className="px-2 py-2 text-left text-xs">Ngành hàng / Product line</th>
                    <th className="px-2 py-2 text-center text-xs w-14">App</th>
                    <th className="px-2 py-2 text-center text-xs w-20" title="Hiển thị đầu tiên trong carousel Sản phẩm nổi bật">
                      Nổi bật
                    </th>
                    <th className="px-2 py-2 text-center text-xs w-20" title="Số nhỏ hiển thị trước">
                      Thứ tự
                    </th>
                    <th className="px-2 py-2 text-right text-xs w-28">Giá</th>
                    {columns.slice(0, 2).map((column) => (
                      <th key={column._id || column.key} className="px-2 py-2 text-left text-xs w-28 whitespace-nowrap">
                        {column.name}
                      </th>
                    ))}
                    <th className="px-2 py-2 text-right text-xs">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 8 }).map((_, rowIdx) => (
                    <tr key={rowIdx} className="border-b border-gray-100 last:border-0">
                      <td className="px-2 py-3"><Skeleton variant="rect" height={12} width={12} rounded /></td>
                      <td className="px-2 py-3"><Skeleton variant="rect" height={36} width={36} rounded /></td>
                      <td className="px-2 py-3"><Skeleton variant="rect" height={10} width="80%" /></td>
                      <td className="px-2 py-3 space-y-1">
                        <Skeleton variant="rect" height={11} width="85%" />
                        <Skeleton variant="rect" height={9} width="55%" />
                      </td>
                      <td className="px-2 py-3 space-y-1">
                        <Skeleton variant="rect" height={10} width="80%" />
                        <Skeleton variant="rect" height={9} width="60%" />
                      </td>
                      <td className="px-2 py-3 text-center"><Skeleton variant="rect" height={10} width={16} className="mx-auto" /></td>
                      <td className="px-2 py-3 text-center"><Skeleton variant="rect" height={16} width={16} className="mx-auto" /></td>
                      <td className="px-2 py-3 text-center"><Skeleton variant="rect" height={16} width={28} className="mx-auto" /></td>
                      <td className="px-2 py-3 text-right"><Skeleton variant="rect" height={10} width="80%" /></td>
                      <td className="px-2 py-3"><Skeleton variant="rect" height={10} width="80%" /></td>
                      <td className="px-2 py-3"><Skeleton variant="rect" height={10} width="70%" /></td>
                      <td className="px-2 py-3">
                        <div className="flex justify-end gap-1">
                          <Skeleton variant="rect" height={22} width={22} rounded />
                          <Skeleton variant="rect" height={22} width={22} rounded />
                          <Skeleton variant="rect" height={22} width={22} rounded />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    <th className="px-2 py-2 w-10">
                      <input
                        type="checkbox"
                        checked={
                          filtered.length > 0 &&
                          selectedIds.length === filtered.length
                        }
                        onChange={toggleAll}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                      />
                    </th>
                    <th className="px-2 py-2 text-left text-xs">Ảnh</th>
                    <th className="px-2 py-2 text-left text-xs">Mã SKU</th>
                    <th className="px-2 py-2 text-left text-xs min-w-[200px]">Tên sản phẩm</th>
                    <th className="px-2 py-2 text-left text-xs">Ngành hàng / Product line</th>
                    <th className="px-2 py-2 text-center text-xs w-14">App</th>
                    <th
                      className="px-2 py-2 text-center text-xs w-20"
                      title="Hiển thị đầu tiên trong carousel Sản phẩm nổi bật"
                    >
                      Nổi bật
                    </th>
                    <th
                      className="px-2 py-2 text-center text-xs w-20"
                      title="Số nhỏ hiển thị trước"
                    >
                      Thứ tự
                    </th>
                    <th className="px-2 py-2 text-right text-xs w-28">Giá</th>
                    {columns.slice(0, 2).map((column) => (
                      <th
                        key={column._id || column.key}
                        className="px-2 py-2 text-left text-xs w-28 whitespace-nowrap"
                      >
                        {column.name}
                      </th>
                    ))}
                    <th className="px-2 py-2 text-right text-xs">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => {
                    const industriesList = Array.isArray(product.industries)
                      ? product.industries
                      : [];
                    const plList = Array.isArray(product.productLines)
                      ? product.productLines
                      : [];
                    const firstIndustryId =
                      industriesList.length > 0
                        ? typeof industriesList[0] === 'object'
                          ? industriesList[0]?._id
                          : industriesList[0]
                        : null;
                    const mtObj = firstIndustryId
                      ? mainTreeById.get(String(firstIndustryId))
                      : null;
                    const productLineNames = plList
                      .map((p) => (typeof p === 'object' ? p?.name : null))
                      .filter(Boolean)
                      .join(', ');
                    return (
                      <tr
                        key={product._id}
                        className={`table-row ${
                          selectedIds.includes(product._id)
                            ? 'bg-primary/5'
                            : ''
                        }`}
                      >
                        <td className="px-2 py-2">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(product._id)}
                            onChange={() => toggleOne(product._id)}
                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <img
                            src={
                              product.imageUrl ||
                              'https://via.placeholder.com/40'
                            }
                            alt={product.name}
                            className="w-10 h-10 object-cover rounded"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <span className="text-xs font-mono text-gray-600">
                            {product.productCode || '—'}
                          </span>
                        </td>
                        <td className="px-2 py-2">
                          <div className="text-xs font-medium">{product.name}</div>
                          {product.nameEn && (
                            <div className="text-[10px] text-gray-400">
                              {product.nameEn}
                            </div>
                          )}
                        </td>
                        <td className="px-2 py-2 text-xs text-gray-500">
                          <div className="whitespace-nowrap">{mtObj?.name || '—'}</div>
                          {productLineNames && (
                            <div className="text-[10px] text-gray-400 whitespace-nowrap">{productLineNames}</div>
                          )}
                        </td>
                        <td className="px-2 py-2 text-center text-xs text-gray-500 w-14">
                          {Array.isArray(product.applications)
                            ? product.applications.length
                            : 0}
                        </td>
                        <td className="px-2 py-2 text-center w-20">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(product)}
                            title={
                              product.isFeatured === true
                                ? 'Bỏ đánh dấu nổi bật'
                                : 'Đánh dấu là sản phẩm nổi bật'
                            }
                            aria-pressed={product.isFeatured === true}
                            className={`p-1 rounded transition-colors ${
                              product.isFeatured === true
                                ? 'bg-yellow-50 text-yellow-500 hover:bg-yellow-100'
                                : 'bg-gray-50 text-gray-300 hover:bg-gray-100 hover:text-gray-400'
                            }`}
                          >
                            <FiStar
                              size={14}
                              className={
                                product.isFeatured === true ? 'fill-current' : ''
                              }
                            />
                          </button>
                        </td>
                        <td className="px-2 py-2 text-center w-20">
                          {product.isFeatured === true ? (
                            <input
                              key={`${product._id}-${product.displayOrder ?? 0}`}
                              type="number"
                              min={0}
                              defaultValue={product.displayOrder ?? 0}
                              onBlur={(e) =>
                                handleSaveOrder(product, e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') e.currentTarget.blur();
                              }}
                              className="input-field text-xs text-center px-1 py-1 w-14"
                              title="Số nhỏ hiển thị trước"
                            />
                          ) : (
                            <span className="text-gray-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-2 py-2 text-right text-xs whitespace-nowrap w-28">
                          {product.priceVisible ? (
                            <span className="font-medium">
                              {formatPrice(product.price)}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">Liên hệ</span>
                          )}
                        </td>
                        {columns.slice(0, 2).map((column) => {
                          const value =
                            product.attributes?.[column.key] ?? product[column.key];
                          return (
                            <td
                              key={column._id || column.key}
                              className="px-2 py-2 text-xs text-gray-500 w-28"
                            >
                              {value ? (
                                <span
                                  className="line-clamp-2"
                                  dangerouslySetInnerHTML={{ __html: value }}
                                />
                              ) : (
                                '—'
                              )}
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 text-right">
                          <div className="flex justify-end gap-1">
                            {product.tdsUrl ? (
                              <a
                                href={product.tdsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                title="Xem TDS"
                              >
                                <FiFile size={14} />
                              </a>
                            ) : (
                              <button
                                onClick={() => handleUploadTDS(product._id)}
                                className="p-1 text-gray-400 hover:bg-gray-50 rounded"
                                title="Upload TDS"
                              >
                                <FiUpload size={14} />
                              </button>
                            )}
                            <button
                              onClick={() =>
                                navigate(`/products/${product._id}/edit`)
                              }
                              className="p-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                              title="Sửa"
                            >
                              <FiEdit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(product._id)}
                              className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100"
                              title="Xóa"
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
              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-gray-400 gap-2">
                  <span className="text-3xl">📦</span>
                  <p className="text-sm">Chưa có sản phẩm nào.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductList;
