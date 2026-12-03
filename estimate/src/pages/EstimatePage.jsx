import { useState, useEffect, useCallback, useMemo } from 'react';
import { FiPlus, FiDownload, FiDollarSign, FiList, FiLogIn, FiCode, FiFileText } from 'react-icons/fi';
import { motion } from 'framer-motion';
import SEO from '../components/SEO';
import Header from '../components/Header';
import LoginModal from '../components/LoginModal';
import StatCard from '../components/StatCard';
import ConfirmModal from '../components/ConfirmModal';
import EstimateTable, { formatCurrency, GROUP_OPTIONS } from '../components/EstimateTable';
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
   * Tổng theo nhóm. Nhóm "tuỳ chọn" có totalCost = 0 nên không ảnh hưởng
   * tổng chung — tổng báo giá vẫn là 10.000.000 đ.
   */
  const totals = useMemo(
    () =>
      items.reduce(
        (acc, item) => {
          const group = item.group || GROUP_OPTIONS[0].value;
          const cost = Number(item.totalCost) || 0;
          acc.cost += cost;
          acc.byGroup[group] = (acc.byGroup[group] || 0) + cost;
          return acc;
        },
        { cost: 0, byGroup: {} }
      ),
    [items]
  );

  const groupTotal = (group) => totals.byGroup[group] || 0;
  const GROUP_DEV = GROUP_OPTIONS[0].value;
  const GROUP_CONTENT = GROUP_OPTIONS[1].value;

  /** STT gợi ý khi thêm mới = max(stt hiện có) + 1. */
  const nextStt = useMemo(() => {
    const maxStt = items.reduce((max, item) => Math.max(max, Number(item.stt) || 0), 0);
    return maxStt + 1;
  }, [items]);

  const handleCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (item) => {
    setEditing(item);
    setFormOpen(true);
  };

  const handleDelete = (item) => {
    setDeleting(item);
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

  /**
   * Xuất CSV — BOM UTF-8 để Excel mở đúng tiếng Việt.
   * Nội dung rich-text được làm phẳng về text trước khi ghi.
   */
  const handleExport = () => {
    const strip = (html) =>
      String(html || '')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/p>/gi, ' ')
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const headers = [
      'STT',
      'Nhóm',
      'Hạng mục',
      'Hạng mục (EN)',
      'Yêu cầu',
      'Mô tả',
      'Độ phức tạp',
      'Đơn giá',
      'Thành tiền',
      'Ghi chú',
      'Sản phẩm',
    ];

    const rows = items.map((item) => [
      item.stt ?? '',
      item.group || '',
      item.feature || '',
      item.featureEn || '',
      strip(item.requirement),
      strip(item.description),
      item.complexity || '',
      item.hourlyRate ?? 0,
      item.totalCost ?? 0,
      item.notes || '',
      item.product || '',
    ]);

    const escapeCell = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bao-gia-du-an.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <SEO title="Báo giá dự án" />
      <Header
        user={user}
        onLoginClick={() => setLoginOpen(true)}
        onLogout={logout}
      />

      <main className="max-w-[1400px] mx-auto px-4 py-5 space-y-4">
        {/* Tiêu đề trang */}
        <div className="card p-4">
          <h1 className="text-lg font-semibold text-primary">Báo giá dự án</h1>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Bảng báo giá chi tiết theo từng hạng mục: yêu cầu, mô tả, độ phức tạp,
            đơn giá và thành tiền. Nội dung song ngữ tiếng Việt và tiếng Anh.
          </p>
        </div>

        {loading ? (
          <EstimateSkeleton />
        ) : (
          <>
            {/* Thống kê tổng quan */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={<FiList size={18} />} label="Tổng hạng mục" value={items.length} />
              <StatCard
                icon={<FiCode size={18} />}
                label={GROUP_DEV}
                value={formatCurrency(groupTotal(GROUP_DEV))}
                color="blue"
                delay={0.05}
              />
              <StatCard
                icon={<FiFileText size={18} />}
                label={GROUP_CONTENT}
                value={formatCurrency(groupTotal(GROUP_CONTENT))}
                color="yellow"
                delay={0.1}
              />
              <StatCard
                icon={<FiDollarSign size={18} />}
                label="Tổng thành tiền"
                value={formatCurrency(totals.cost)}
                color="green"
                delay={0.15}
              />
            </div>

            {/* Thanh công cụ */}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={handleExport}
                disabled={items.length === 0}
                className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-50"
              >
                <FiDownload size={15} /> Xuất CSV
              </button>
              {canEdit ? (
                <button
                  type="button"
                  onClick={handleCreate}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <FiPlus size={15} /> Thêm hạng mục
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <FiLogIn size={15} /> Đăng nhập để chỉnh sửa
                </button>
              )}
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
              canEdit={canEdit}
              onEdit={handleEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          </>
        )}
      </main>

      {/* Modal đăng nhập */}
      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />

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
