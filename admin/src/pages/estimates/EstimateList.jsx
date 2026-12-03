import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiDownload, FiClock, FiCalendar, FiDollarSign, FiList } from 'react-icons/fi';
import { motion } from 'framer-motion';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import RichText from '../../components/RichText';
import StatCard from '../../components/StatCard';
import adminApi from '../../api/adminApi';
import { useAdminStore, useAdminStoreEntity, useNotification } from '../../hooks/useAdminStore';

const COMPLEXITY_OPTIONS = [
  { value: 'Low', label: 'Low', color: 'bg-green-100 text-green-800' },
  { value: 'Medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'High', label: 'High', color: 'bg-red-100 text-red-800' },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(value) || 0);

const ComplexityBadge = ({ value }) => {
  const option =
    COMPLEXITY_OPTIONS.find((opt) => opt.value === value) || COMPLEXITY_OPTIONS[1];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${option.color}`}
    >
      {option.label}
    </span>
  );
};

const EstimateList = () => {
  const { addNotification } = useNotification();
  const navigate = useNavigate();
  const openConfirm = useAdminStore((s) => s.ui.openConfirm);

  const estimates = useAdminStoreEntity('estimates');

  const [deleting, setDeleting] = useState(null);
  // fetchAll chỉ bật `loading` sau khi effect chạy, nên cần cờ riêng để
  // tránh nháy trạng thái "chưa có dữ liệu" ở lần render đầu.
  const [firstLoad, setFirstLoad] = useState(true);

  const load = useCallback(async () => {
    try {
      // invalidateList trước khi fetch: fetchAll có cache danh sách,
      // không invalidate thì sau khi thêm/sửa/xoá bảng không cập nhật.
      estimates.invalidateList();
      await estimates.fetchAll();
    } catch (err) {
      addNotification('Lỗi tải dữ liệu', 'error');
    } finally {
      setFirstLoad(false);
    }
  }, [estimates, addNotification]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items = estimates.allItems;
  const loading = firstLoad || estimates.loading;

  const totals = useMemo(
    () =>
      items.reduce(
        (acc, item) => ({
          hours: acc.hours + (Number(item.estimatedHours) || 0),
          days: acc.days + (Number(item.estimatedDays) || 0),
          cost: acc.cost + (Number(item.totalCost) || 0),
        }),
        { hours: 0, days: 0, cost: 0 }
      ),
    [items]
  );

  const handleDelete = useCallback(
    (id) => {
      openConfirm({
        title: 'Xóa hạng mục báo giá',
        message: 'Xác nhận xóa hạng mục này? Hành động không thể hoàn tác.',
        confirmText: 'Xóa',
        confirmStyle: 'danger',
        onConfirm: async () => {
          setDeleting(id);
          try {
            await adminApi.deleteEstimate(id);
            addNotification('Đã xóa hạng mục');
            await load();
          } catch (err) {
            addNotification(err.response?.data?.message || 'Xóa thất bại', 'error');
          } finally {
            setDeleting(null);
          }
        },
      });
    },
    [openConfirm, addNotification, load]
  );

  /**
   * Xuất CSV — BOM UTF-8 để Excel mở đúng tiếng Việt.
   * Nội dung rich-text được làm phẳng về text trước khi ghi.
   */
  const handleExport = useCallback(() => {
    const strip = (html) =>
      String(html || '')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/p>/gi, ' ')
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const headers = [
      'STT',
      'Hạng mục',
      'Yêu cầu',
      'Mô tả',
      'Độ phức tạp',
      'Số giờ',
      'Số ngày',
      'Đơn giá',
      'Thành tiền',
      'Ghi chú',
      'Sản phẩm',
    ];

    const rows = items.map((item) => [
      item.stt ?? '',
      item.feature || '',
      strip(item.requirement),
      strip(item.description),
      item.complexity || '',
      item.estimatedHours ?? 0,
      item.estimatedDays ?? 0,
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
  }, [items]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO title="Báo giá" />
      <Header title="Báo giá dự án" />

      <div className="p-4 space-y-4">
        {/* Thống kê tổng quan */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<FiList size={18} />}
            label="Tổng hạng mục"
            value={items.length}
          />
          <StatCard
            icon={<FiClock size={18} />}
            label="Tổng số giờ"
            value={totals.hours}
            color="blue"
            delay={0.05}
          />
          <StatCard
            icon={<FiCalendar size={18} />}
            label="Tổng số ngày"
            value={totals.days}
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
          <button
            type="button"
            onClick={() => navigate('/estimates/new')}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <FiPlus size={15} /> Thêm hạng mục
          </button>
        </div>

        {/* Bảng dữ liệu */}
        <div className="card overflow-hidden p-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              Chưa có hạng mục báo giá nào
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead>
                  <tr className="table-header">
                    <th className="px-3 py-2 w-14 text-center">STT</th>
                    <th className="px-3 py-2 text-left">Hạng mục</th>
                    <th className="px-3 py-2 text-left w-[22%]">Yêu cầu</th>
                    <th className="px-3 py-2 text-left w-[26%]">Mô tả</th>
                    <th className="px-3 py-2 w-28 text-center">Độ phức tạp</th>
                    <th className="px-3 py-2 w-20 text-right">Số giờ</th>
                    <th className="px-3 py-2 w-20 text-right">Số ngày</th>
                    <th className="px-3 py-2 w-28 text-right">Đơn giá</th>
                    <th className="px-3 py-2 w-32 text-right">Thành tiền</th>
                    <th className="px-3 py-2 w-24 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id} className="table-row align-top">
                      <td className="px-3 py-2 text-center text-xs font-medium text-gray-700">
                        {item.stt}
                      </td>
                      <td className="px-3 py-2">
                        <div className="text-xs font-medium text-gray-800 leading-snug">
                          {item.feature}
                        </div>
                        {item.notes && (
                          <div className="text-[10px] text-gray-400 mt-0.5">{item.notes}</div>
                        )}
                        {item.product && (
                          <div className="text-[10px] text-gray-400 mt-0.5">{item.product}</div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-600">
                        {item.requirement ? (
                          <RichText html={item.requirement} clamp={3} fallback="—" />
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-600">
                        {item.description ? (
                          <RichText html={item.description} clamp={3} fallback="—" />
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <ComplexityBadge value={item.complexity} />
                      </td>
                      <td className="px-3 py-2 text-xs text-right text-gray-600">
                        {item.estimatedHours ?? 0}
                      </td>
                      <td className="px-3 py-2 text-xs text-right text-gray-600">
                        {item.estimatedDays ?? 0}
                      </td>
                      <td className="px-3 py-2 text-xs text-right text-gray-600 whitespace-nowrap">
                        {formatCurrency(item.hourlyRate)}
                      </td>
                      <td className="px-3 py-2 text-xs text-right font-semibold text-gray-900 whitespace-nowrap">
                        {formatCurrency(item.totalCost)}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/estimates/${item._id}/edit`)}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors"
                            title="Sửa"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            disabled={deleting === item._id}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-40"
                            title="Xóa"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-primary-50/60">
                    <td className="px-3 py-2 text-center text-xs font-semibold text-gray-700" colSpan={5}>
                      Tổng cộng
                    </td>
                    <td className="px-3 py-2 text-xs text-right font-bold text-primary">
                      {totals.hours}
                    </td>
                    <td className="px-3 py-2 text-xs text-right font-bold text-primary">
                      {totals.days}
                    </td>
                    <td className="px-3 py-2" />
                    <td className="px-3 py-2 text-xs text-right font-bold text-primary whitespace-nowrap">
                      {formatCurrency(totals.cost)}
                    </td>
                    <td className="px-3 py-2" />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default EstimateList;
