import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiX, FiEye, FiDownload } from 'react-icons/fi';
import Header from '../../components/Header';
import SEO from '../../components/SEO';
import adminApi from '../../api/adminApi';

const PAGE_SIZE = 20;

const formatDateTime = (d) => (d ? new Date(d).toLocaleString('vi-VN') : '-');

/**
 * Danh sách lượt tải file TDS.
 *
 * Khách tải TDS không cần tài khoản nên mỗi lượt tải gắn với thông tin liên hệ
 * (họ tên, email, số điện thoại, công ty) do khách nhập trước khi tải.
 */
const TdsDownloadList = () => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Debounce ô tìm kiếm, đổi từ khoá thì quay về trang 1
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchDownloads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getTdsDownloads({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch,
      });
      const data = res.data?.data || {};
      setItems(data.items || []);
      setTotal(data.pagination?.total ?? 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được danh sách lượt tải TDS');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchDownloads();
  }, [fetchDownloads]);

  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const res = await adminApi.getTdsDownloadDetail(id);
      setDetail(res.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được chi tiết lượt tải TDS');
    } finally {
      setDetailLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <SEO title="Lượt tải TDS" />
      <Header title="Lượt tải TDS" />

      <div className="p-4">
        <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
          <p className="text-sm text-gray-500">Tổng {total} lượt tải</p>
          <div className="relative">
            <FiSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm họ tên, email, SĐT, công ty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-8 pr-8 text-xs py-2 w-72"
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

        {error && <div className="bg-red-50 text-red-600 text-xs p-2 rounded-lg mb-3">{error}</div>}

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              {debouncedSearch ? 'Không tìm thấy lượt tải nào' : 'Chưa có lượt tải TDS nào'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    {['Họ tên', 'Liên hệ', 'Công ty', 'Sản phẩm', 'Thời gian', ''].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row._id} className="table-row">
                      <td className="px-3 py-2 text-xs font-medium text-gray-800">{row.name || '-'}</td>
                      <td className="px-3 py-2 text-xs">
                        <div className="flex flex-col gap-0.5">
                          {row.email && (
                            <a href={`mailto:${row.email}`} className="text-blue-600 hover:underline">
                              {row.email}
                            </a>
                          )}
                          {row.phone && (
                            <a href={`tel:${row.phone}`} className="text-primary hover:underline">
                              {row.phone}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-600">{row.company || '-'}</td>
                      <td className="px-3 py-2 text-xs text-gray-600">
                        {row.productId ? (
                          <div>
                            <p className="font-medium text-gray-700">{row.productId.name || '-'}</p>
                            {row.productId.productCode && (
                              <p className="text-[11px] text-gray-400">{row.productId.productCode}</p>
                            )}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-500">{formatDateTime(row.createdAt)}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => openDetail(row._id)}
                          className="text-primary hover:text-primary/80"
                          title="Xem chi tiết"
                        >
                          <FiEye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2 mt-3 text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded border disabled:opacity-40"
            >
              Trước
            </button>
            <span className="text-gray-500">Trang {page} / {totalPages}</span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded border disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        )}
      </div>

      {(detail || detailLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white">
              <h3 className="text-base font-semibold">Chi tiết lượt tải TDS</h3>
              <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600">
                <FiX size={20} />
              </button>
            </div>

            {detailLoading || !detail ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <div className="p-4 space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Họ tên</p>
                    <p className="font-medium">{detail.name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Công ty</p>
                    <p className="font-medium">{detail.company || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Email</p>
                    {detail.email ? (
                      <a href={`mailto:${detail.email}`} className="text-blue-600 hover:underline">
                        {detail.email}
                      </a>
                    ) : (
                      <p>-</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Điện thoại</p>
                    {detail.phone ? (
                      <a href={`tel:${detail.phone}`} className="text-primary hover:underline">
                        {detail.phone}
                      </a>
                    ) : (
                      <p>-</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Thời gian tải</p>
                    <p>{formatDateTime(detail.createdAt)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Sản phẩm</p>
                  {detail.productId ? (
                    <div className="flex items-center gap-3 border rounded-lg p-2">
                      {detail.productId.imageUrl && (
                        <img
                          src={detail.productId.imageUrl}
                          alt={detail.productId.name}
                          className="w-12 h-12 object-cover rounded bg-gray-100"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{detail.productId.name}</p>
                        {detail.productId.productCode && (
                          <p className="text-xs text-gray-500">{detail.productId.productCode}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400">Sản phẩm đã bị xoá</p>
                  )}
                </div>

                {detail.tdsUrl && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Tệp đã tải</p>
                    <a
                      href={detail.tdsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-primary hover:underline text-sm"
                    >
                      <FiDownload size={14} />
                      {detail.tdsUrl}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default TdsDownloadList;
