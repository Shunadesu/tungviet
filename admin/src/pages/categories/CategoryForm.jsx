import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiSave,
  FiSearch,
  FiX,
  FiCheckSquare,
  FiSquare,
  FiPackage,
} from 'react-icons/fi';
import HeaderWithBreadcrumb from '../settings/HeaderWithBreadcrumb';
import RichEditor from '../../components/RichEditor';
import ImageUploadField from '../../components/ImageUploadField';
import SEO from '../../components/SEO';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

const emptyForm = {
  name: '',
  nameEn: '',
  slug: '',
  description: '',
  descriptionEn: '',
  imageUrl: '',
  mainTree: '',
  order: 0,
  isActive: true,
};

const CategoryForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [mainTrees, setMainTrees] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [productFilter, setProductFilter] = useState('selected'); // all | selected | unselected
  const [formData, setFormData] = useState({ ...emptyForm });

  useEffect(() => {
    const fetchMainTrees = async () => {
      try {
        const res = await adminApi.getMainTrees();
        setMainTrees(Array.isArray(res.data?.data) ? res.data.data : []);
      } catch (err) {
        console.error(err);
      }
    };
    const fetchProducts = async () => {
      try {
        const res = await adminApi.getProducts();
        setProducts(Array.isArray(res.data?.data) ? res.data.data : res.data?.data?.items || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMainTrees();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!isEditing || !id) return;
    const fetchCategory = async () => {
      try {
        const res = await adminApi.getCategory(id);
        const cat = res.data?.data;
        if (!cat) {
          addNotification('Không tìm thấy product line', 'error');
          navigate('/categories');
          return;
        }
        const mtId = cat.mainTree?._id || cat.mainTree || '';
        setFormData({
          name: cat.name || '',
          nameEn: cat.nameEn || '',
          slug: cat.slug || '',
          description: cat.description || '',
          descriptionEn: cat.descriptionEn || '',
          imageUrl: cat.imageUrl || '',
          mainTree: mtId,
          order: cat.order ?? 0,
          isActive: cat.isActive !== false,
        });
        
        // Fetch products that belong to this category
        const productsRes = await adminApi.getProducts();
        const allProducts = Array.isArray(productsRes.data?.data) 
          ? productsRes.data.data 
          : productsRes.data?.data?.items || [];
        
        const categoryProducts = allProducts.filter(p => {
          const lines = Array.isArray(p.productLines) ? p.productLines : [];
          return lines.some(lineId => {
            const lid = typeof lineId === 'object' ? lineId._id : lineId;
            return String(lid) === String(id);
          });
        });
        
        setSelectedProducts(categoryProducts.map(p => p._id));
      } catch (error) {
        addNotification(
          error.response?.data?.message || 'Không thể tải product line',
          'error'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchCategory();
  }, [id, isEditing, navigate, addNotification]);

  const selectedSet = useMemo(
    () => new Set(selectedProducts.map(String)),
    [selectedProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((product) => {
      const isSelected = selectedSet.has(String(product._id));
      if (productFilter === 'selected' && !isSelected) return false;
      if (productFilter === 'unselected' && isSelected) return false;
      if (!q) return true;
      const haystack = [
        product.name,
        product.nameEn,
        product.productCode,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, productSearch, productFilter, selectedSet]);

  const toggleProduct = (productId) => {
    setSelectedProducts((prev) =>
      prev.some((pid) => String(pid) === String(productId))
        ? prev.filter((pid) => String(pid) !== String(productId))
        : [...prev, productId]
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = filteredProducts.map((p) => p._id);
    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((pid) => selectedSet.has(String(pid)));
    setSelectedProducts((prev) => {
      if (allSelected) {
        const visibleSet = new Set(visibleIds.map(String));
        return prev.filter((pid) => !visibleSet.has(String(pid)));
      }
      const next = [...prev];
      for (const pid of visibleIds) {
        if (!next.some((existing) => String(existing) === String(pid))) {
          next.push(pid);
        }
      }
      return next;
    });
  };

  const handleImageUpload = async (file) => {
    setUploadingImage(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url;
      if (url) {
        setFormData((prev) => ({ ...prev, imageUrl: url }));
        addNotification('Upload ảnh thành công');
      }
    } catch (err) {
      addNotification('Upload ảnh thất bại', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      addNotification('Vui lòng nhập tên', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...formData,
        mainTree: formData.mainTree || null,
      };
      if (isEditing) {
        await adminApi.updateCategory(id, payload);
        
        // Update products: add/remove this category from productLines
        const updatePromises = products.map(async (product) => {
          const isSelected = selectedProducts.includes(product._id);
          const currentLines = Array.isArray(product.productLines) ? product.productLines : [];
          const currentLineIds = currentLines.map(l => String(typeof l === 'object' ? l._id : l));
          const hasCategory = currentLineIds.includes(String(id));
          
          if (isSelected && !hasCategory) {
            // Add category to product
            const updatedLines = [...currentLineIds, id];
            await adminApi.updateProduct(product._id, { productLines: updatedLines });
          } else if (!isSelected && hasCategory) {
            // Remove category from product
            const updatedLines = currentLineIds.filter(lid => String(lid) !== String(id));
            await adminApi.updateProduct(product._id, { productLines: updatedLines });
          }
        });
        
        await Promise.all(updatePromises);
        addNotification('Cập nhật product line thành công');
      } else {
        const createRes = await adminApi.createCategory(payload);
        const newCategoryId = createRes.data?.data?._id;
        
        // Add new category to selected products
        if (newCategoryId && selectedProducts.length > 0) {
          const updatePromises = selectedProducts.map(async (productId) => {
            const product = products.find(p => p._id === productId);
            if (!product) return;
            
            const currentLines = Array.isArray(product.productLines) ? product.productLines : [];
            const currentLineIds = currentLines.map(l => String(typeof l === 'object' ? l._id : l));
            const updatedLines = [...currentLineIds, newCategoryId];
            
            await adminApi.updateProduct(productId, { productLines: updatedLines });
          });
          
          await Promise.all(updatePromises);
        }
        
        addNotification('Thêm product line thành công');
      }
      navigate('/categories');
    } catch (error) {
      addNotification(
        error.response?.data?.message || 'Có lỗi xảy ra',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <>
      <SEO
        title={isEditing ? 'Sửa product line' : 'Thêm product line'}
        description="Quản lý Danh mục Sản phẩm"
        url="/categories"
      />
      <HeaderWithBreadcrumb
        title={isEditing ? 'Sửa product line' : 'Thêm product line'}
        breadcrumbs={[
          { label: 'Product line', path: '/categories' },
          { label: isEditing ? 'Sửa' : 'Thêm mới' },
        ]}
        actions={
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="btn-secondary flex items-center gap-1.5 text-xs"
          >
            <FiArrowLeft size={14} />
            Quay lại
          </button>
        }
      />

      <div className="p-4">
        <form
          onSubmit={handleSubmit}
          className="card mx-auto space-y-3"
        >
          <div>
            <label className="block text-xs font-medium mb-1">
              Tên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              className="input-field"
              placeholder="VD: ROSIN MODIFIED MALEIC RESIN"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Tên tiếng Anh
            </label>
            <input
              type="text"
              value={formData.nameEn}
              onChange={(e) =>
                setFormData({ ...formData, nameEn: e.target.value })
              }
              className="input-field"
              placeholder="English name (optional)"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Slug (tự động nếu trống)
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) =>
                setFormData({ ...formData, slug: e.target.value })
              }
              className="input-field"
              placeholder="rosin-modified-maleic-resin"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Ngành hàng
            </label>
            <select
              value={formData.mainTree}
              onChange={(e) =>
                setFormData({ ...formData, mainTree: e.target.value })
              }
              className="input-field"
            >
              <option value="">— Chọn ngành hàng —</option>
              {mainTrees.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} {t.nameEn ? `(${t.nameEn})` : ''}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-400 mt-1">
              Optional. Có thể để trống nếu product line đứng độc lập.
            </p>
          </div>

          <ImageUploadField
            label="Hình ảnh"
            value={formData.imageUrl}
            onChange={(url) =>
              setFormData((prev) => ({ ...prev, imageUrl: url }))
            }
            onUpload={handleImageUpload}
            uploading={uploadingImage}
            hint="Ảnh đại diện cho product line, hiển thị ở hero trang chi tiết."
          />

          <div>
            <label className="block text-xs font-medium mb-1">Mô tả</label>
            <RichEditor
              value={formData.description}
              onChange={(value) =>
                setFormData({ ...formData, description: value })
              }
              placeholder="Mô tả..."
              minHeight={140}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Mô tả tiếng Anh
            </label>
            <RichEditor
              value={formData.descriptionEn}
              onChange={(value) =>
                setFormData({ ...formData, descriptionEn: value })
              }
              placeholder="English description"
              minHeight={140}
            />
          </div>

          <div className="flex items-center gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Thứ tự
              </label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    order: Number(e.target.value) || 0,
                  })
                }
                className="input-field w-24"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer select-none mt-5">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="rounded"
              />
              <span className="text-xs font-medium">Đang hoạt động</span>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <label className="flex items-center gap-1.5 text-xs font-medium">
                <FiPackage size={13} className="text-gray-500" />
                Sản phẩm thuộc danh mục này
                <span className="ml-1 inline-flex items-center rounded-full bg-primary-50 text-primary-700 px-2 py-0.5 text-[10px] font-semibold">
                  {selectedProducts.length} đã chọn
                </span>
              </label>
              {selectedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedProducts([])}
                  className="text-[11px] text-red-500 hover:text-red-600 hover:underline"
                >
                  Bỏ chọn tất cả
                </button>
              )}
            </div>

            {/* Toolbar: search + filter */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
              <div className="relative flex-1">
                <FiSearch
                  size={13}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Tìm theo tên hoặc SKU..."
                  className="input-field text-xs pl-8 pr-8 py-1.5"
                />
                {productSearch && (
                  <button
                    type="button"
                    onClick={() => setProductSearch('')}
                    aria-label="Xóa tìm kiếm"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FiX size={12} />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-0.5 bg-gray-50">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'selected', label: 'Đã chọn' },
                  { id: 'unselected', label: 'Chưa chọn' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProductFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      productFilter === opt.id
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-left text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
                    <th className="px-2 py-2 w-10 text-center">
                      <button
                        type="button"
                        onClick={toggleAllVisible}
                        aria-label="Chọn/bỏ chọn tất cả đang hiển thị"
                        className="text-gray-500 hover:text-primary"
                        title="Chọn / bỏ chọn tất cả đang hiển thị"
                      >
                        {filteredProducts.length > 0 &&
                        filteredProducts.every((p) => selectedSet.has(String(p._id))) ? (
                          <FiCheckSquare size={13} />
                        ) : (
                          <FiSquare size={13} />
                        )}
                      </button>
                    </th>
                    <th className="px-2 py-2 w-12">Ảnh</th>
                    <th className="px-2 py-2">Tên sản phẩm</th>
                    <th className="px-2 py-2 w-32">SKU</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-gray-400 italic">
                        Chưa có sản phẩm nào
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-gray-400 italic">
                        {productFilter === 'selected' ? (
                          <span className="not-italic">
                            Chưa có sản phẩm nào được chọn.{' '}
                            <button
                              type="button"
                              onClick={() => setProductFilter('all')}
                              className="text-primary hover:underline font-medium"
                            >
                              Xem tất cả sản phẩm
                            </button>
                          </span>
                        ) : productSearch.trim() ? (
                          'Không tìm thấy sản phẩm phù hợp'
                        ) : (
                          'Không có sản phẩm ở mục này'
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => {
                      const isSelected = selectedSet.has(String(product._id));
                      return (
                        <tr
                          key={product._id}
                          onClick={() => toggleProduct(product._id)}
                          className={`border-b border-gray-100 last:border-0 cursor-pointer transition-colors ${
                            isSelected ? 'bg-primary-50/60' : 'hover:bg-gray-50'
                          }`}
                        >
                          <td className="px-2 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleProduct(product._id)}
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`Chọn ${product.name}`}
                              className="rounded"
                            />
                          </td>
                          <td className="px-2 py-2">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt=""
                                className="w-8 h-8 rounded object-cover border"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded bg-gray-100 text-gray-400 flex items-center justify-center">
                                <FiPackage size={12} />
                              </div>
                            )}
                          </td>
                          <td className="px-2 py-2">
                            <div className="font-medium text-gray-800 truncate max-w-[320px]">
                              {product.name}
                            </div>
                            {product.nameEn && (
                              <div className="text-[10px] text-gray-400 truncate max-w-[320px]">
                                {product.nameEn}
                              </div>
                            )}
                          </td>
                          <td className="px-2 py-2 text-gray-500 font-mono text-[10px]">
                            {product.productCode || '—'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-1.5">
              <p className="text-[10px] text-gray-400">
                Hiển thị {filteredProducts.length}/{products.length} sản phẩm
              </p>
              <p className="text-[10px] text-gray-400">
                Chọn các sản phẩm thuộc danh mục này (có thể chọn nhiều).
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="btn-secondary text-xs"
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn-primary text-xs flex items-center gap-1.5 disabled:opacity-50"
              disabled={saving}
            >
              <FiSave size={14} />
              {saving
                ? 'Đang lưu...'
                : isEditing
                ? 'Cập nhật'
                : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default CategoryForm;