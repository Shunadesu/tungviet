import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiX,
  FiCopy,
  FiEye,
  FiEyeOff,
  FiChevronUp,
  FiChevronDown,
  FiBriefcase,
  FiExternalLink,
} from 'react-icons/fi';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import Pagination from '../../components/Pagination';
import BulkActionBar from '../../components/BulkActionBar';
import adminApi from '../../api/adminApi';
import { useAdminStore, useNotification } from '../../hooks/useAdminStore';

const PAGE_SIZE = 20;

const EMPLOYMENT_LABELS = {
  'full-time': 'Toàn thời gian',
  'part-time': 'Bán thời gian',
  internship: 'Thực tập',
  contract: 'Hợp đồng',
};

const WORK_MODE_LABELS = {
  onsite: 'Tại văn phòng',
  hybrid: 'Linh hoạt',
  remote: 'Từ xa',
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('vi-VN') : '—';

const isExpired = (deadline) =>
  Boolean(deadline) && new Date(deadline).getTime() < Date.now();

const CareerJobList = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const openConfirm = useAdminStore((s) => s.ui.openConfirm);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | inactive | expired
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const queryParams = useMemo(() => {
    const params = { page, limit: PAGE_SIZE };
    if (search.trim()) params.search = search.trim();
    if (filter === 'active') params.isActive = 'true';
    if (filter === 'inactive') params.isActive = 'false';
    if (filter === 'expired') params.expired = 'true';
    return params;
  }, [page, search, filter]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCareerJobs(queryParams);
      const data = res.data?.data || [];
      setItems(Array.isArray(data) ? data : []);
      setTotal(res.data?.pagination?.total ?? 0);
      setSelectedIds([]);
    } catch (err) {
      addNotification(err.response?.data?.message || 'Không tải được danh sách tin tuyển dụng', 'error');
    } finally {
      setLoading(false);
    }
  }, [queryParams, addNotification]);

  useEffect(() => {
    load();
  }, [load]);

  // Đổi từ khoá/bộ lọc → quay về trang 1.
  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const toggleOne = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const allSelected = items.length > 0 && items.every((it) => selectedIds.includes(it._id));

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(items.map((it) => it._id));
  };

  const runBulk = useCallback(
    async (action, isActive) => {
      if (selectedIds.length === 0) return;
      setBulkLoading(true);
      try {
        await adminApi.bulkCareerJobs({ ids: selectedIds, action, isActive });
        addNotification(
          action === 'delete'
            ? `Đã xoá ${selectedIds.length} tin tuyển dụng`
            : 'Cập nhật trạng thái thành công'
        );
        await load();
      } catch (err) {
        addNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      } finally {
        setBulkLoading(false);
      }
    },
    [selectedIds, load, addNotification]
  );

  const handleBulkDelete = useCallback(() => {
    if (selectedIds.length === 0) return;
    openConfirm({
      title: 'Xoá hàng loạt',
      message: `Xoá ${selectedIds.length} tin tuyển dụng đã chọn? Hành động này không thể hoàn tác.`,
      confirmText: 'Xoá',
      confirmStyle: 'danger',
      onConfirm: () => runBulk('delete'),
    });
  }, [selectedIds, openConfirm, runBulk]);

  const handleDelete = useCallback(
    (row) => {
      openConfirm({
        title: 'Xoá tin tuyển dụng',
        message: `Xoá tin "${row.title?.vi || row.title?.en || ''}"?`,
        confirmText: 'Xoá',
        confirmStyle: 'danger',
        onConfirm: async () => {
          try {
            await adminApi.deleteCareerJob(row._id);
            addNotification('Đã xoá tin tuyển dụng');
            await load();
          } catch (err) {
            addNotification(err.response?.data?.message || 'Xoá thất bại', 'error');
          }
        },
      });
    },
    [openConfirm, addNotification, load]
  );

  const handleDuplicate = useCallback(
    async (row) => {
      try {
        await adminApi.duplicateCareerJob(row._id);
        addNotification('Đã nhân bản tin tuyển dụng (đang tạm ẩn)');
        await load();
      } catch (err) {
        addNotification(err.response?.data?.message || 'Nhân bản thất bại', 'error');
      }
    },
    [addNotification, load]
  );

  const toggleActive = useCallback(
    async (row) => {
      try {
        await adminApi.bulkCareerJobs({
          ids: [row._id],
          action: 'toggleActive',
          isActive: row.isActive === false,
        });
        addNotification(row.isActive === false ? 'Đã hiển thị tin' : 'Đã ẩn tin');
        await load();
      } catch (err) {
        addNotification(err.response?.data?.message || 'Cập nhật thất bại', 'error');
      }
    },
    [addNotification, load]
  );

  const moveItem = useCallback(
    async (idx, direction) => {
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return;
      const next = [...items];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      setItems(next);
      try {
        await adminApi.reorderCareerJobs(
          next.map((it, i) => ({ _id: it._id, order: i }))
        );
      } catch (err) {
        addNotification('Không lưu được thứ tự mới', 'error');
        await load();
      }
    },
    [items, load, addNotification]
  );

  const renderAction = (row) => (
    <>
      <a
        href={`/career/${row.slug}`}
        target="_blank"
        rel="noopener noreferrer"
        className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
        title="Xem trên website"
      >
        <FiExternalLink size={14} />
      </a>
      <button
        onClick={() => navigate(`/career-jobs/${row._id}/edit`)}
        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
        title="Sửa"
      >
        <FiEdit2 size={14} />
      </button>
      <button
        onClick={() => handleDuplicate(row)}
        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
        title="Nhân bản"
      >
        <FiCopy size={14} />
      </button>
      <button
        onClick={() => toggleActive(row)}
        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded transition-colors"
        title={row.isActive === false ? 'Hiển thị' : 'Ẩn'}
      >
        {row.isActive === false ? <FiEye size={14} /> : <FiEyeOff size={14} />}
      </button>
      <button
        onClick={() => handleDelete(row)}
        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
        title="Xoá"
      >
        <FiTrash2 size={14} />
      </button>
    </>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO title="Tin tuyển dụng" description="Quản lý tin tuyển dụng" url="/career-jobs" />
      <Header title="Tin tuyển dụng" />

      <div className="p-4">
        <BulkActionBar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          onDelete={handleBulkDelete}
          onActivate={() => runBulk('toggleActive', true)}
          onDeactivate={() => runBulk('toggleActive', false)}
          loading={bulkLoading}
          entityName="tin"
        />

        <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-700">
              Danh sách tin tuyển dụng
              <span className="ml-1.5 text-gray-400 font-normal">({total})</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field text-xs py-2 w-40"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hiển thị</option>
              <option value="inactive">Tạm ẩn</option>
              <option value="expired">Đã hết hạn</option>
            </select>

            <div className="relative">
              <FiSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm tiêu đề, phòng ban..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-8 pr-8 text-xs py-2 w-56"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <FiX size={12} />
                </button>
              )}
            </div>

            <button
              onClick={() => navigate('/career-jobs/new')}
              className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
            >
              <FiPlus size={16} />
              Thêm tin tuyển dụng
            </button>
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
              <FiBriefcase size={48} className="text-gray-300" />
              <p className="text-base">
                {search || filter !== 'all'
                  ? 'Không tìm thấy tin tuyển dụng phù hợp'
                  : 'Chưa có tin tuyển dụng nào'}
              </p>
              {!search && filter === 'all' && (
                <button
                  onClick={() => navigate('/career-jobs/new')}
                  className="btn-primary text-sm px-4 py-2"
                >
                  Thêm tin đầu tiên
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    <th className="px-3 py-2 w-10">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                        aria-label="Chọn tất cả"
                      />
                    </th>
                    <th className="px-3 py-2 text-left">Tin tuyển dụng</th>
                    <th className="px-3 py-2 text-left">Hình thức</th>
                    <th className="px-3 py-2 text-left">Hạn nộp</th>
                    <th className="px-3 py-2 text-center w-20">Thứ tự</th>
                    <th className="px-3 py-2 text-center w-24">Trạng thái</th>
                    <th className="px-3 py-2 text-right w-44">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row, idx) => {
                    const expired = isExpired(row.deadline);
                    const checked = selectedIds.includes(row._id);
                    return (
                      <tr
                        key={row._id}
                        className={`table-row ${checked ? 'bg-primary/5' : ''}`}
                      >
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOne(row._id)}
                            className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                            aria-label="Chọn tin"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">
                              {row.isFeatured && (
                                <span className="text-[10px] px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded">
                                  Nổi bật
                                </span>
                              )}
                              <span className="truncate">
                                {row.title?.vi || row.title?.en || '—'}
                              </span>
                            </p>
                            {row.title?.en && (
                              <p className="text-xs text-gray-400 truncate">{row.title.en}</p>
                            )}
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {[row.department?.vi, row.location?.vi]
                                .filter(Boolean)
                                .join(' • ') || '—'}
                            </p>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-xs text-gray-700">
                            {EMPLOYMENT_LABELS[row.employmentType] || row.employmentType}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {WORK_MODE_LABELS[row.workMode] || row.workMode}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`text-xs ${expired ? 'text-red-500' : 'text-gray-600'}`}>
                            {formatDate(row.deadline)}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => moveItem(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FiChevronUp size={14} />
                            </button>
                            <button
                              onClick={() => moveItem(idx, 'down')}
                              disabled={idx === items.length - 1}
                              className="p-1 text-gray-400 hover:text-primary disabled:opacity-30"
                            >
                              <FiChevronDown size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center">
                          {expired ? (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-50 text-red-500">
                              Hết hạn
                            </span>
                          ) : (
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded ${
                                row.isActive !== false
                                  ? 'bg-green-50 text-green-700'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {row.isActive !== false ? 'Hiện' : 'Ẩn'}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-1">{renderAction(row)}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-3">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CareerJobList;
