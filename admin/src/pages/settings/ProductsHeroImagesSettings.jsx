import { useCallback, useEffect, useState } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiImage,
  FiSave,
} from 'react-icons/fi';
import HeaderWithBreadcrumb from './HeaderWithBreadcrumb';
import ImageUploadField from '../../components/ImageUploadField';
import Modal from '../../components/Modal';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

const emptyForm = { imageUrl: '', alt: '', active: true };

export default function ProductsHeroImagesSettings() {
  const { addNotification } = useNotification();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getProductsHeroImages();
      setItems(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      addNotification(
        err.response?.data?.message || 'Không tải được danh sách ảnh hero',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(String(item._id));
    setForm({
      imageUrl: item.imageUrl || '',
      alt: item.alt || '',
      active: item.active !== false,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res?.data?.data?.url || res?.data?.url || '';
      if (url) {
        setForm((prev) => ({ ...prev, imageUrl: url }));
      } else {
        addNotification('Upload ảnh thất bại', 'error');
      }
    } catch (err) {
      addNotification(
        err.response?.data?.message || 'Upload ảnh thất bại',
        'error'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.imageUrl.trim()) {
      addNotification('Vui lòng chọn ảnh hoặc nhập URL ảnh', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        imageUrl: form.imageUrl.trim(),
        alt: form.alt.trim(),
        active: form.active,
      };
      if (editingId) {
        await adminApi.updateProductsHeroImage(editingId, payload);
        addNotification('Cập nhật ảnh hero thành công');
      } else {
        await adminApi.addProductsHeroImage(payload);
        addNotification('Thêm ảnh hero thành công');
      }
      closeModal();
      await loadItems();
    } catch (err) {
      addNotification(
        err.response?.data?.message || 'Lưu ảnh thất bại',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Xoá ảnh hero này? Khung ảnh trên trang sản phẩm sẽ cập nhật lại.')) {
      return;
    }
    try {
      await adminApi.deleteProductsHeroImage(String(item._id));
      addNotification('Xoá ảnh hero thành công');
      await loadItems();
    } catch (err) {
      addNotification(
        err.response?.data?.message || 'Xoá ảnh thất bại',
        'error'
      );
    }
  };

  const handleToggleActive = async (item) => {
    try {
      await adminApi.updateProductsHeroImage(String(item._id), {
        imageUrl: item.imageUrl,
        alt: item.alt || '',
        active: item.active === false,
      });
      await loadItems();
    } catch (err) {
      addNotification(
        err.response?.data?.message || 'Cập nhật trạng thái thất bại',
        'error'
      );
    }
  };

  return (
    <>
      <HeaderWithBreadcrumb
        title="Ảnh hero trang sản phẩm"
        backTo="/settings/appearance"
        backLabel="Cài đặt"
      />
      <div className="p-4 pt-3 max-w-4xl">
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="text-xs text-gray-500">
            Quản lý ảnh trong khung <strong>Hero product image</strong> ở đầu trang Sản phẩm.
            Ảnh đang bật đầu tiên sẽ hiển thị trên client (thay cho khung placeholder).
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="btn-primary flex items-center gap-1 text-xs whitespace-nowrap"
          >
            <FiPlus size={14} /> Thêm ảnh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
          </div>
        ) : items.length === 0 ? (
          <div className="card text-center py-10 text-xs text-gray-500 space-y-2">
            <FiImage size={28} className="mx-auto text-gray-300" />
            <p>Chưa có ảnh hero nào. Bấm "Thêm ảnh" để thay thế khung placeholder.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={item._id} className="card flex items-center gap-3 p-3">
                <img
                  src={item.imageUrl}
                  alt={item.alt || ''}
                  className="w-36 h-24 object-cover rounded border bg-gray-50 shrink-0"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {item.alt || <span className="italic text-gray-400">(không có mô tả ảnh)</span>}
                  </p>
                  <p className="text-[11px] text-gray-400 truncate">{item.imageUrl}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        item.active !== false
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {item.active !== false ? 'Hiển thị' : 'Đã ẩn'}
                    </span>
                    <span className="text-[10px] text-gray-400">Thứ tự: {item.order ?? idx}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className="p-2 text-gray-500 hover:text-primary"
                    title={item.active !== false ? 'Ẩn ảnh' : 'Bật ảnh'}
                  >
                    {item.active !== false ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 text-gray-500 hover:text-primary"
                    title="Sửa"
                  >
                    <FiEdit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded"
                    title="Xoá"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingId ? 'Sửa ảnh hero' : 'Thêm ảnh hero'}
      >
        <div className="space-y-3">
          <ImageUploadField
            label="Ảnh hero sản phẩm (tỉ lệ đề xuất 16:10)"
            hint="Upload ảnh từ máy tính hoặc dán URL ảnh."
            value={form.imageUrl}
            uploading={uploading}
            onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
            onUpload={handleUpload}
          />

          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Mô tả ảnh (alt)
            </label>
            <input
              type="text"
              value={form.alt}
              onChange={(e) => setForm((prev) => ({ ...prev, alt: e.target.value }))}
              placeholder="VD: Sản phẩm keo dán công nghiệp"
              className="input-field text-xs"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-gray-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
              className="rounded"
            />
            Hiển thị trên client
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <button
              type="button"
              onClick={closeModal}
              className="btn-secondary text-xs"
              disabled={saving || uploading}
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="btn-primary text-xs flex items-center gap-1"
              disabled={saving || uploading}
            >
              <FiSave size={13} />
              {saving ? 'Đang lưu...' : editingId ? 'Cập nhật' : 'Thêm ảnh'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
