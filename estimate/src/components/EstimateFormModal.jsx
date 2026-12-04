import { useState, useEffect, useCallback, useRef } from 'react';
import { FiSave } from 'react-icons/fi';
import Modal from './Modal';
import RichEditor from './RichEditor';
import estimateApi from '../api/estimateApi';
import { GROUP_OPTIONS } from './EstimateTable';

const COMPLEXITY_OPTIONS = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];

const emptyForm = () => ({
  stt: 0,
  feature: '',
  featureEn: '',
  requirement: '',
  description: '',
  complexity: 'Medium',
  group: GROUP_OPTIONS[0].value,
  hourlyRate: 0,
  totalCost: 0,
  notes: '',
  product: '',
});

/**
 * Modal thêm / sửa hạng mục báo giá.
 * Props:
 *  - isOpen, onClose
 *  - item: hạng mục đang sửa (null = thêm mới)
 *  - nextStt: STT gợi ý khi thêm mới (max(stt hiện có) + 1)
 *  - onSaved: callback sau khi lưu thành công
 */
const EstimateFormModal = ({ isOpen, onClose, item, nextStt, onSaved }) => {
  const isEdit = Boolean(item);

  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  // STT gợi ý nằm trong ref: nếu để trong deps của effect bên dưới thì mỗi lần
  // danh sách được nạp lại (refetch sau khi xoá/sửa) form đang mở sẽ bị reset,
  // mất nội dung người dùng đang gõ.
  const nextSttRef = useRef(nextStt);
  nextSttRef.current = nextStt;

  // Nạp dữ liệu khi mở modal: sửa → lấy từ item, thêm mới → form rỗng + STT gợi ý.
  useEffect(() => {
    if (!isOpen) return;

    setError('');
    if (isEdit) {
      setForm({
        stt: item.stt ?? 0,
        feature: item.feature || '',
        featureEn: item.featureEn || '',
        requirement: item.requirement || '',
        description: item.description || '',
        complexity: item.complexity || 'Medium',
        group: item.group || GROUP_OPTIONS[0].value,
        hourlyRate: item.hourlyRate ?? 0,
        totalCost: item.totalCost ?? 0,
        notes: item.notes || '',
        product: item.product || '',
      });
    } else {
      setForm({ ...emptyForm(), stt: nextSttRef.current ?? 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isEdit, item]);

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.feature.trim()) {
        setError('Tên hạng mục là bắt buộc');
        return;
      }
      const stt = Number(form.stt);
      if (!Number.isInteger(stt) || stt < 0) {
        setError('STT phải là số nguyên không âm');
        return;
      }

      setSaving(true);
      setError('');
      try {
        const payload = {
          stt,
          feature: form.feature.trim(),
          featureEn: form.featureEn.trim(),
          requirement: form.requirement || '',
          description: form.description || '',
          complexity: form.complexity,
          group: form.group,
          hourlyRate: Number(form.hourlyRate) || 0,
          totalCost: Number(form.totalCost) || 0,
          notes: form.notes || '',
          product: form.product || '',
        };

        if (isEdit) {
          await estimateApi.updateEstimate(item._id, payload);
        } else {
          await estimateApi.createEstimate(payload);
        }
        onSaved?.();
        onClose();
      } catch (err) {
        // Server trả message rõ ràng (VD: "STT 7 đã tồn tại" — code DUPLICATE_STT).
        setError(err.response?.data?.message || 'Lỗi khi lưu hạng mục');
      } finally {
        setSaving(false);
      }
    },
    [form, isEdit, item, onSaved, onClose]
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? () => {} : onClose}
      title={isEdit ? 'Sửa hạng mục báo giá' : 'Thêm hạng mục báo giá'}
      size="xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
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

        {/* Tên hạng mục tiếng Anh */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Hạng mục (EN)</label>
          <input
            type="text"
            value={form.featureEn}
            onChange={(e) => set('featureEn', e.target.value)}
            className="input-field"
            placeholder="VD: Home, About & Contact Pages"
          />
          <p className="text-[10px] text-gray-400 mt-1">
            Tên tiếng Anh hiển thị ngay dưới tên tiếng Việt trong bảng báo giá.
          </p>
        </div>

        {/* Yêu cầu */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Yêu cầu</label>
          <RichEditor
            value={form.requirement}
            onChange={(v) => set('requirement', v)}
            placeholder="Mô tả yêu cầu của hạng mục này (tiếng Việt ở trên, tiếng Anh ở dưới)..."
            minHeight={120}
          />
        </div>

        {/* Mô tả */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
          <RichEditor
            value={form.description}
            onChange={(v) => set('description', v)}
            placeholder="Mô tả chi tiết phạm vi công việc (tiếng Việt ở trên, tiếng Anh ở dưới)..."
            minHeight={160}
          />
        </div>

        {/* Nhóm + Độ phức tạp */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nhóm</label>
            <select
              value={form.group}
              onChange={(e) => set('group', e.target.value)}
              className="input-field"
            >
              {GROUP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value}
                </option>
              ))}
            </select>
          </div>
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
        </div>

        {/* Đơn giá đơn vị + thành tiền */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Đơn giá đơn vị (VND)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={form.hourlyRate}
              onChange={(e) => set('hourlyRate', e.target.value)}
              className="input-field"
            />
            <p className="text-[10px] text-gray-400 mt-1">
              Chỉ dùng cho nhóm phát sinh: đơn giá trên 1 đơn vị tính (VD: 1 bài, 1 sản phẩm).
              Hạng mục trọn gói để 0, giá nằm ở ô Thành tiền.
            </p>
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
            <p className="text-[10px] text-gray-400 mt-1">
              Hạng mục tuỳ chọn để 0 — không tính vào tổng.
            </p>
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
              placeholder="VD: 250.000đ/bài, Tuỳ chọn, Miễn phí"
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

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* Nút lưu */}
        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-secondary text-sm disabled:opacity-50"
          >
            Huỷ
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60"
          >
            <FiSave size={15} />
            {saving ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm hạng mục'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EstimateFormModal;
