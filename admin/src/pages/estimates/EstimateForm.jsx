import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';
import { motion } from 'framer-motion';
import HeaderWithBreadcrumb from '../settings/HeaderWithBreadcrumb';
import SEO from '../../components/SEO';
import RichEditor from '../../components/RichEditor';
import adminApi from '../../api/adminApi';
import { useNotification } from '../../hooks/useAdminStore';

const COMPLEXITY_OPTIONS = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];

const emptyForm = () => ({
  stt: 0,
  feature: '',
  requirement: '',
  description: '',
  complexity: 'Medium',
  estimatedHours: 0,
  estimatedDays: 0,
  hourlyRate: 450000,
  totalCost: 0,
  notes: '',
  product: '',
});

const EstimateForm = () => {
  const { addNotification } = useNotification();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(emptyForm());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  /**
   * Khi tạo mới: STT mặc định = max(stt hiện có) + 1.
   * STT là index unique trong DB nên phải chọn số chưa dùng.
   */
  const loadNextStt = useCallback(async () => {
    try {
      const res = await adminApi.getEstimates();
      const items = res?.data?.data;
      const list = Array.isArray(items) ? items : [];
      const maxStt = list.reduce((max, item) => Math.max(max, Number(item.stt) || 0), 0);
      set('stt', maxStt + 1);
    } catch {
      set('stt', 1);
    }
  }, []);

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      adminApi
        .getEstimate(id)
        .then((res) => {
          const d = res?.data?.data;
          if (!d) {
            addNotification('Không tìm thấy hạng mục', 'error');
            navigate('/estimates');
            return;
          }
          setForm({
            stt: d.stt ?? 0,
            feature: d.feature || '',
            requirement: d.requirement || '',
            description: d.description || '',
            complexity: d.complexity || 'Medium',
            estimatedHours: d.estimatedHours ?? 0,
            estimatedDays: d.estimatedDays ?? 0,
            hourlyRate: d.hourlyRate ?? 0,
            totalCost: d.totalCost ?? 0,
            notes: d.notes || '',
            product: d.product || '',
          });
        })
        .catch((err) => {
          addNotification(err.response?.data?.message || 'Lỗi tải hạng mục', 'error');
          navigate('/estimates');
        })
        .finally(() => setLoading(false));
    } else {
      loadNextStt();
    }
  }, [id, isEdit, navigate, addNotification, loadNextStt]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.feature.trim()) {
      addNotification('Tên hạng mục là bắt buộc', 'error');
      return;
    }
    const stt = Number(form.stt);
    if (!Number.isInteger(stt) || stt < 0) {
      addNotification('STT phải là số nguyên không âm', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        stt,
        feature: form.feature.trim(),
        requirement: form.requirement || '',
        description: form.description || '',
        complexity: form.complexity,
        estimatedHours: Number(form.estimatedHours) || 0,
        estimatedDays: Number(form.estimatedDays) || 0,
        hourlyRate: Number(form.hourlyRate) || 0,
        totalCost: Number(form.totalCost) || 0,
        notes: form.notes || '',
        product: form.product || '',
      };

      if (isEdit) {
        await adminApi.updateEstimate(id, payload);
        addNotification('Cập nhật hạng mục thành công');
      } else {
        await adminApi.createEstimate(payload);
        addNotification('Thêm hạng mục thành công');
      }
      navigate('/estimates');
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lỗi khi lưu', 'error');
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
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO title={isEdit ? 'Sửa hạng mục báo giá' : 'Thêm hạng mục báo giá'} />
      <HeaderWithBreadcrumb
        title={isEdit ? 'Sửa hạng mục báo giá' : 'Thêm hạng mục báo giá'}
        backTo="/estimates"
        backLabel="Danh sách báo giá"
      />

      <div className="p-4 max-w-4xl mx-auto">
        <form onSubmit={handleSave} className="space-y-5">
          {/* STT + Hạng mục */}
          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">STT *</label>
              <input
                type="number"
                min={0}
                step={1}
                value={form.stt}
                onChange={(e) => set('stt', e.target.value)}
                className="input-field"
                required
              />
              <p className="text-[10px] text-gray-400 mt-1">Số thứ tự, không được trùng.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hạng mục *</label>
              <input
                type="text"
                value={form.feature}
                onChange={(e) => set('feature', e.target.value)}
                className="input-field"
                placeholder="VD: Trang chủ, Giới thiệu, Liên hệ"
                required
              />
            </div>
          </div>

          {/* Yêu cầu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Yêu cầu</label>
            <RichEditor
              value={form.requirement}
              onChange={(v) => set('requirement', v)}
              placeholder="Mô tả yêu cầu của hạng mục này..."
              minHeight={120}
            />
          </div>

          {/* Mô tả */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
            <RichEditor
              value={form.description}
              onChange={(v) => set('description', v)}
              placeholder="Mô tả chi tiết phạm vi công việc..."
              minHeight={160}
            />
          </div>

          {/* Độ phức tạp + số giờ/ngày */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Độ phức tạp</label>
              <select
                value={form.complexity}
                onChange={(e) => set('complexity', e.target.value)}
                className="input-field"
              >
                {COMPLEXITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số giờ ước tính</label>
              <input
                type="number"
                min={0}
                step={1}
                value={form.estimatedHours}
                onChange={(e) => set('estimatedHours', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số ngày ước tính</label>
              <input
                type="number"
                min={0}
                step={1}
                value={form.estimatedDays}
                onChange={(e) => set('estimatedDays', e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {/* Đơn giá + thành tiền */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Đơn giá (VND/giờ)</label>
              <input
                type="number"
                min={0}
                step={1000}
                value={form.hourlyRate}
                onChange={(e) => set('hourlyRate', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thành tiền (VND)</label>
              <input
                type="number"
                min={0}
                step={1000}
                value={form.totalCost}
                onChange={(e) => set('totalCost', e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {/* Ghi chú + Sản phẩm */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => set('notes', e.target.value)}
                className="input-field"
                placeholder="VD: Tuỳ chọn, Miễn phí"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sản phẩm</label>
              <input
                type="text"
                value={form.product}
                onChange={(e) => set('product', e.target.value)}
                className="input-field"
                placeholder="Sản phẩm liên quan (nếu có)"
              />
            </div>
          </div>

          {/* Nút lưu */}
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => navigate('/estimates')}
              className="btn-secondary text-sm"
            >
              Huỷ
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60">
              <FiSave size={15} />
              {saving ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm hạng mục'}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default EstimateForm;
