import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch,
  FiX,
  FiTrash2,
  FiDownload,
  FiEye,
  FiInbox,
  FiMail,
  FiPhone,
  FiFileText,
} from 'react-icons/fi';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import Pagination from '../../components/Pagination';
import BulkActionBar from '../../components/BulkActionBar';
import adminApi from '../../api/adminApi';
import { useAdminStore, useNotification } from '../../hooks/useAdminStore';

const PAGE_SIZE = 20;

const STATUS_META = {
  new: { label: 'Mới', cls: 'bg-blue-50 text-blue-600' },
  reviewing: { label: 'Đang xem xét', cls: 'bg-amber-50 text-amber-600' },
  interview: { label: 'Phỏng vấn', cls: 'bg-indigo-50 text-indigo-600' },
  hired: { label: 'Đã tuyển', cls: 'bg-green-50 text-green-700' },
  rejected: { label: 'Từ chối', cls: 'bg-red-50 text-red-500' },
};

const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString('vi-VN') : '—';

const pick = (field) => field?.vi || field?.en || '';

const CareerApplicationList = () => {
  const { addNotification } = useNotification();
  const openConfirm = useAdminStore((s) => s.ui.openConfirm);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [jobFilter, setJobFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('new');
  const [savingDetail, setSavingDetail] = useState(false);

  const queryParams = useMemo(() => {
    const params = { page, limit: PAGE_SIZE };
    if (search.trim()) params.search = search.trim();
    if (statusFilter) params.status = statusFilter;
    if (jobFilter) params.jobId = jobFilter;
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    return params;
  }, [page, search, statusFilter, jobFilter, fromDate, toDate]);

  const loadStats = useCallback(async () => {
    try {
      const res = await adminApi.getCareerApplicationStats();
      setStats(res.data?.data || null);
    } catch {
      /* im lặng — badge chỉ mang tính tham khảo */
    }
  }, []);

  const loadJobs = useCallback(async () => {
    try {
      const res = await adminApi.getCareerJobs({ page: 1, limit: 100 });
      const data = res.data?.data;
      setJobs(Array.isArray(data) ? data : []);
    } catch {
      /* im lặng */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCareerApplications(queryParams);
      const data = res.data?.data || [];
      setItems(Array.isArray(data) ? data : []);
      setTotal(res.data?.pagination?.total ?? 0);
      setSelectedIds([]);
    } catch (err) {
      addNotification(
        err.response?.data?.message || 'Không tải được danh sách hồ sơ',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [queryParams, addNotification]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    loadStats();
    loadJobs();
  }, [loadStats, loadJobs]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, jobFilter, fromDate, toDate]);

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
    async (action, status) => {
      if (selectedIds.length === 0) return;
      setBulkLoading(true);
      try {
        await adminApi.bulkCareerApplications({ ids: selectedIds, action, status });
        addNotification(
          action === 'delete'
            ? `Đã xoá ${selectedIds.length} hồ sơ`
            : 'Đã cập nhật trạng thái hồ sơ'
        );
        await Promise.all([load(), loadStats()]);
      } catch (err) {
        addNotification(err.response?.data?.message || 'Có lỗi xảy ra', 'error');
      } finally {
        setBulkLoading(false);
      }
    },
    [selectedIds, load, loadStats, addNotification]
  );

  const handleBulkDelete = useCallback(() => {
    if (selectedIds.length === 0) return;
    openConfirm({
      title: 'Xoá hàng loạt',
      message: `Xoá ${selectedIds.length} hồ sơ đã chọn? File CV đính kèm cũng sẽ bị xoá và không thể khôi phục.`,
      confirmText: 'Xoá',
      confirmStyle: 'danger',
      onConfirm: () => runBulk('delete'),
    });
  }, [selectedIds, openConfirm, runBulk]);

  const handleDelete = useCallback(
    (row) => {
      openConfirm({
        title: 'Xoá hồ sơ',
        message: `Xoá hồ sơ của "${row.name}"? File CV đính kèm cũng sẽ bị xoá.`,
        confirmText: 'Xoá',
        confirmStyle: 'danger',
        onConfirm: async () => {
          try {
            await adminApi.deleteCareerApplication(row._id);
            addNotification('Đã xoá hồ sơ');
            setDetail(null);
            await Promise.all([load(), loadStats()]);
          } catch (err) {
            addNotification(err.response?.data?.message || 'Xoá thất bại', 'error');
          }
        },
      });
    },
    [openConfirm, addNotification, load, loadStats]
  );

  const openDetail = useCallback(
    async (row) => {
      setDetailLoading(true);
      setDetail(row);
      setNoteDraft(row.adminNote || '');
      setStatusDraft(row.status || 'new');
      try {
        const res = await adminApi.getCareerApplication(row._id);
        const doc = res.data?.data;
        if (doc) {
          setDetail(doc);
          setNoteDraft(doc.adminNote || '');
          setStatusDraft(doc.status || 'new');
        }
      } catch {
        /* dùng dữ liệu từ danh sách */
      } finally {
        setDetailLoading(false);
      }
    },
    []
  );

  const saveDetail = useCallback(async () => {
    if (!detail) return;
    setSavingDetail(true);
    try {
      const res = await adminApi.updateCareerApplication(detail._id, {
        status: statusDraft,
        adminNote: noteDraft,
      });
      const doc = res.data?.data;
      if (doc) setDetail(doc);
      addNotification('Cập nhật hồ sơ thành công');
      await Promise.all([load(), loadStats()]);
    } catch (err) {
      addNotification(err.response?.data?.message || 'Lưu thất bại', 'error');
    } finally {
      setSavingDetail(false);
    }
  }, [detail, statusDraft, noteDraft, load, loadStats, addNotification]);

  const downloadCv = useCallback(
    async (row) => {
      try {
        const res = await adminApi.downloadCareerCv(row._id);
        const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
        const link = document.createElement('a');
        link.href = url;
        const safeName = `${(row.name || 'ung-vien').replace(/[^\w\-]+/g, '-')}-CV.pdf`;
        link.setAttribute('download', safeName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (err) {
        addNotification(
          err.response?.data?.message || 'Không tải được CV',
          'error'
        );
      }
    },
    [addNotification]
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO
        title="Hồ sơ ứng tuyển"
        description="Quản lý hồ sơ ứng viên nộp qua trang tuyển dụng"
        url="/career-applications"
      />
      <Header title="Hồ sơ ứng tuyển" />

      <div className="p-4">
        <BulkActionBar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          onDelete={handleBulkDelete}
          loading={bulkLoading}
          entityName="hồ sơ"
        />

        {/* Thống kê nhanh */}
        {stats && (
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="text-[11px] px-2 py-1 rounded bg-gray-100 text-gray-600">
              Tổng: <strong>{stats.total}</strong>
            </span>
            {STATUS_OPTIONS.map((s) => (
              <span
                key={s.value}
                className={`text-[11px] px-2 py-1 rounded ${STATUS_META[s.value].cls}`}
              >
                {s.label}: <strong>{stats[s.value] || 0}</strong>
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">
            Danh sách hồ sơ
            <span className="ml-1.5 text-gray-400 font-normal">({total})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="input-field text-xs py-2 w-48"
            >
              <option value="">Tất cả vị trí</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {pick(job.title)}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field text-xs py-2 w-36"
            >
              <option value="">Tất cả trạng thái</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="input-field text-xs py-2 w-36"
              title="Từ ngày"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="input-field text-xs py-2 w-36"
              title="Đến ngày"
            />

            <div className="relative">
              <FiSearch
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Tìm tên, email, SĐT..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-8 pr-8 text-xs py-2 w-52"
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
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
              <FiInbox size={48} className="text-gray-300" />
              <p className="text-base">
                {search || statusFilter || jobFilter || fromDate || toDate
                  ? 'Không tìm thấy hồ sơ phù hợp'
                  : 'Chưa có hồ sơ ứng tuyển nào'}
              </p>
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
                    <th className="px-3 py-2 text-left">Ứng viên</th>
                    <th className="px-3 py-2 text-left">Vị trí ứng tuyển</th>
                    <th className="px-3 py-2 text-left">Ngày nộp</th>
                    <th className="px-3 py-2 text-center w-28">Trạng thái</th>
                    <th className="px-3 py-2 text-right w-32">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => {
                    const checked = selectedIds.includes(row._id);
                    const meta = STATUS_META[row.status] || STATUS_META.new;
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
                            aria-label="Chọn hồ sơ"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-sm font-medium text-gray-800">{row.name}</p>
                          <p className="text-[11px] text-gray-500">{row.email}</p>
                          {row.phone && (
                            <p className="text-[11px] text-gray-400">{row.phone}</p>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <p className="text-xs text-gray-700 max-w-[220px] truncate">
                            {pick(row.jobTitle) || '—'}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          <span className="text-xs text-gray-600">
                            {formatDateTime(row.createdAt)}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${meta.cls}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => openDetail(row)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Xem chi tiết"
                            >
                              <FiEye size={14} />
                            </button>
                            <button
                              onClick={() => downloadCv(row)}
                              disabled={!row.cvFilename}
                              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors disabled:opacity-30"
                              title={row.cvFilename ? 'Tải CV' : 'Không có CV'}
                            >
                              <FiDownload size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(row)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Xoá"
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
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-3">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      {/* Modal chi tiết hồ sơ */}
      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-8 overflow-y-auto"
            onClick={() => setDetail(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <h3 className="font-semibold text-gray-800">Chi tiết hồ sơ</h3>
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <FiX size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4 max-h-[72vh] overflow-y-auto">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold shrink-0">
                    {(detail.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-gray-800">{detail.name}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <FiMail size={12} /> {detail.email}
                      </span>
                      {detail.phone && (
                        <span className="flex items-center gap-1">
                          <FiPhone size={12} /> {detail.phone}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1.5">
                      Vị trí: <strong>{pick(detail.jobTitle) || '—'}</strong>
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Nộp lúc: {formatDateTime(detail.createdAt)}
                    </p>
                  </div>
                </div>

                {detail.coverLetter && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Thư giới thiệu
                    </label>
                    <div className="text-sm text-gray-700 whitespace-pre-line bg-gray-50 border rounded-lg p-3 max-h-44 overflow-y-auto">
                      {detail.coverLetter}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Trạng thái
                    </label>
                    <select
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value)}
                      className="input-field text-sm w-full"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      CV đính kèm
                    </label>
                    <button
                      type="button"
                      onClick={() => downloadCv(detail)}
                      disabled={!detail.cvFilename}
                      className="btn-secondary flex items-center gap-2 text-xs disabled:opacity-40 w-full justify-center"
                    >
                      <FiFileText size={13} />
                      {detail.cvFilename
                        ? detail.cvOriginalName || 'Tải CV (PDF)'
                        : 'Không có CV'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Ghi chú nội bộ
                  </label>
                  <textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    rows={3}
                    placeholder="Ghi chú đánh giá, lịch phỏng vấn..."
                    className="input-field text-sm w-full"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between px-5 py-3 border-t">
                <button
                  type="button"
                  onClick={() => handleDelete(detail)}
                  className="text-xs text-red-600 hover:underline flex items-center gap-1"
                >
                  <FiTrash2 size={12} /> Xoá hồ sơ
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDetail(null)}
                    className="btn-secondary text-sm"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={saveDetail}
                    disabled={savingDetail || detailLoading}
                    className="btn-primary text-sm disabled:opacity-60"
                  >
                    {savingDetail ? 'Đang lưu...' : 'Lưu'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CareerApplicationList;
