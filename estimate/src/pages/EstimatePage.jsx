import { useState, useEffect, useCallback, useMemo } from 'react';
import { FiPlus } from 'react-icons/fi';
import { motion } from 'framer-motion';
import SEO from '../components/SEO';
import Header from '../components/Header';
import LoginModal from '../components/LoginModal';
import ConfirmModal from '../components/ConfirmModal';
import EstimateTable from '../components/EstimateTable';
import EstimateFormModal from '../components/EstimateFormModal';
import EstimateSkeleton from '../components/Skeleton';
import estimateApi from '../api/estimateApi';
import { useAuth } from '../context/AuthContext';

const EstimatePage = () => {
  const { user, logout } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');

  const [loginOpen, setLoginOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  /**
   * Hành động khách muốn thực hiện sau khi đăng nhập.
   * null = không có hành động nào đang chờ.
   */
  const [pendingAction, setPendingAction] = useState(null);

  const canEdit = Boolean(user);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const res = await estimateApi.getEstimates();
      const data = res?.data?.data;
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Không tải được bảng báo giá');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /**
   * Tổng tiền toàn bộ bảng báo giá. Nhóm "tuỳ chọn" có totalCost = 0 nên
   * không ảnh hưởng tổng chung — tổng báo giá vẫn là 10.000.000 đ.
   */
  const totals = useMemo(
    () => ({
      cost: items.reduce((sum, item) => sum + (Number(item.totalCost) || 0), 0),
    }),
    [items]
  );

  /** STT gợi ý khi thêm mới = max(stt hiện có) + 1. */
  const nextStt = useMemo(() => {
    const maxStt = items.reduce((max, item) => Math.max(max, Number(item.stt) || 0), 0);
    return maxStt + 1;
  }, [items]);

  /**
   * Chạy hành động sửa/xoá. Nếu khách chưa đăng nhập thì mở form đăng nhập
   * và ghi nhớ hành động đó, đăng nhập xong sẽ chạy tiếp.
   */
  const runOrLogin = (action) => {
    if (canEdit) {
      action();
      return;
    }
    setPendingAction(() => action);
    setLoginOpen(true);
  };

  const handleCreate = () => {
    runOrLogin(() => {
      setEditing(null);
      setFormOpen(true);
    });
  };

  const handleEdit = (item) => {
    runOrLogin(() => {
      setEditing(item);
      setFormOpen(true);
    });
  };

  const handleDelete = (item) => {
    runOrLogin(() => {
      setDeleting(item);
    });
  };

  /** Đăng nhập xong → chạy tiếp hành động khách đang chờ (nếu có). */
  const handleLoginSuccess = () => {
    const action = pendingAction;
    setPendingAction(null);
    action?.();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingId(deleting._id);
    setActionError('');
    try {
      await estimateApi.deleteEstimate(deleting._id);
      setDeleting(null);
      await load();
    } catch (err) {
      setDeleting(null);
      setActionError(err.response?.data?.message || 'Xóa hạng mục thất bại');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <SEO title="Báo giá dự án" />
      <Header user={user} onLogout={logout} />

      <main className="max-w-[1400px] mx-auto px-4 py-5 space-y-4">
        {loading ? (
          <EstimateSkeleton />
        ) : (
          <>
            {/* Thanh công cụ — bấm khi chưa đăng nhập sẽ mở form đăng nhập */}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={handleCreate}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                <FiPlus size={15} /> Thêm hạng mục
              </button>
            </div>

            {loadError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {loadError}
              </p>
            )}

            {actionError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {actionError}
              </p>
            )}

            {/* Bảng dữ liệu */}
            <EstimateTable
              items={items}
              totals={totals}
              onEdit={handleEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          </>
        )}
      </main>

      {/* Modal đăng nhập */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => {
          setLoginOpen(false);
          setPendingAction(null);
        }}
        onSuccess={handleLoginSuccess}
      />

      {/* Modal thêm / sửa */}
      <EstimateFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        item={editing}
        nextStt={nextStt}
        onSaved={load}
      />

      {/* Modal xác nhận xoá */}
      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Xóa hạng mục báo giá"
        message={
          deleting
            ? `Xác nhận xóa hạng mục "${deleting.feature}"? Hành động không thể hoàn tác.`
            : ''
        }
        confirmText="Xóa"
        confirmStyle="danger"
        loading={Boolean(deletingId)}
      />
    </motion.div>
  );
};

export default EstimatePage;
