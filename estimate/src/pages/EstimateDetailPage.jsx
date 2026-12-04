import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiExternalLink } from 'react-icons/fi';
import SEO from '../components/SEO';
import Header from '../components/Header';
import RichText from '../components/RichText';
import {
  ComplexityBadge,
  GroupBadge,
  formatCurrency,
} from '../components/EstimateTable';
import estimateApi from '../api/estimateApi';
import { useAuth } from '../context/AuthContext';

/** Định dạng ngày giờ kiểu Việt Nam. */
const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** Khối thông tin nhỏ (nhãn + giá trị). */
const InfoItem = ({ label, children }) => (
  <div className="rounded-lg border border-gray-100 bg-gray-50/60 px-3 py-2">
    <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">{label}</p>
    <div className="mt-1 text-xs text-gray-800">{children}</div>
  </div>
);

/**
 * Trang chi tiết một hạng mục báo giá.
 *
 * URL: /estimate/:id — mở bằng cách bấm vào STT hoặc tên hạng mục trong bảng.
 * Dữ liệu lấy từ endpoint công khai `GET /api/estimates/:id`.
 */
const EstimateDetailPage = () => {
  const { id } = useParams();
  const { user, logout } = useAuth();

  const [item, setItem] = useState(null);
  const [siblings, setSiblings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await estimateApi.getEstimate(id);
      setItem(res?.data?.data || null);
    } catch (err) {
      const notFound = err.response?.status === 404;
      setError(
        err.response?.data?.message ||
          (notFound
            ? 'Không tìm thấy hạng mục báo giá này'
            : 'Không tải được chi tiết hạng mục')
      );
      setItem(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  /**
   * Danh sách hạng mục (dùng để dựng nút "Trước / Sau"). Lỗi ở đây không
   * ảnh hưởng trang chi tiết nên bị bỏ qua.
   */
  useEffect(() => {
    let alive = true;
    estimateApi
      .getEstimates()
      .then((res) => {
        if (!alive) return;
        const data = res?.data?.data;
        setSiblings(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  /** Hạng mục liền trước / liền sau theo thứ tự STT. */
  const { prevItem, nextItem } = useMemo(() => {
    if (!item || siblings.length === 0) return { prevItem: null, nextItem: null };
    const sorted = [...siblings].sort((a, b) => (a.stt || 0) - (b.stt || 0));
    const index = sorted.findIndex((it) => it._id === item._id);
    if (index === -1) return { prevItem: null, nextItem: null };
    return {
      prevItem: index > 0 ? sorted[index - 1] : null,
      nextItem: index < sorted.length - 1 ? sorted[index + 1] : null,
    };
  }, [item, siblings]);

  const featureText = item?.feature || '';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <SEO
        title={featureText ? `Hạng mục: ${featureText}` : 'Chi tiết hạng mục báo giá'}
        description={
          featureText
            ? `Chi tiết hạng mục "${featureText}" trong bảng báo giá dự án của Tung Viet.`
            : 'Chi tiết hạng mục trong bảng báo giá dự án của Tung Viet.'
        }
        url={item ? `/estimate/${item._id}` : undefined}
        type="article"
      />
      <Header user={user} onLogout={logout} />

      <main className="max-w-[1400px] mx-auto px-4 py-5 space-y-4">
        {/* Thanh điều hướng */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-primary transition-colors"
          >
            <FiArrowLeft size={14} /> Quay lại bảng báo giá
          </Link>

          {item && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-2.5 py-1 text-[11px] font-medium text-primary">
                STT {item.stt}
              </span>
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-primary transition-colors"
              >
                <FiExternalLink size={12} /> Xem toàn bộ bảng
              </Link>
            </div>
          )}
        </div>

        {loading && (
          <div className="card space-y-3">
            <div className="h-6 w-1/3 rounded bg-gray-200/70 animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-gray-200/70 animate-pulse" />
            <div className="h-24 w-full rounded bg-gray-200/70 animate-pulse" />
          </div>
        )}

        {!loading && error && (
          <div className="card p-6 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <Link to="/" className="btn-secondary inline-block mt-4 text-xs">
              Quay lại bảng báo giá
            </Link>
          </div>
        )}

        {!loading && !error && item && (
          <>
            {/* Tiêu đề hạng mục */}
            <section className="card p-4">
              <h1 className="text-base font-semibold text-gray-900 leading-snug">
                {item.feature}
              </h1>
              {item.featureEn && (
                <p className="text-xs text-gray-400 italic mt-0.5">{item.featureEn}</p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <GroupBadge value={item.group} />
                <ComplexityBadge value={item.complexity} />
                {item.product && (
                  <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                    {item.product}
                  </span>
                )}
              </div>

              {item.notes && (
                <p className="mt-3 text-xs text-gray-500 italic">{item.notes}</p>
              )}
            </section>

            {/* Giá & thông tin chung */}
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <InfoItem label="Đơn giá đơn vị (VND)">
                <span className="text-sm font-medium">
                  {item.hourlyRate ? formatCurrency(item.hourlyRate) : '—'}
                </span>
              </InfoItem>
              <InfoItem label="Thành tiền (VND)">
                <span className="text-sm font-bold text-primary">
                  {formatCurrency(item.totalCost)}
                </span>
              </InfoItem>
              <InfoItem label="Nhóm">
                {item.group || '—'}
              </InfoItem>
              <InfoItem label="Độ phức tạp">
                <ComplexityBadge value={item.complexity} />
              </InfoItem>
            </section>

            {/* Yêu cầu */}
            <section className="card p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Yêu cầu
              </h2>
              <div className="mt-2">
                {item.requirement ? (
                  <RichText html={item.requirement} className="rich-text-content-lg" />
                ) : (
                  <p className="text-xs text-gray-400">Không có mô tả yêu cầu.</p>
                )}
              </div>
            </section>

            {/* Mô tả chi tiết */}
            <section className="card p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Mô tả chi tiết
              </h2>
              <div className="mt-2">
                {item.description ? (
                  <RichText html={item.description} className="rich-text-content-lg" />
                ) : (
                  <p className="text-xs text-gray-400">Không có mô tả chi tiết.</p>
                )}
              </div>
            </section>

            {/* Thời gian cập nhật */}
            <section className="grid gap-3 sm:grid-cols-2">
              <InfoItem label="Ngày tạo">{formatDateTime(item.createdAt)}</InfoItem>
              <InfoItem label="Cập nhật lần cuối">
                {formatDateTime(item.updatedAt)}
              </InfoItem>
            </section>

            {/* Điều hướng hạng mục trước / sau */}
            <section className="flex flex-wrap items-center justify-between gap-2">
              {prevItem ? (
                <Link
                  to={`/estimate/${prevItem._id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 hover:border-primary hover:text-primary transition-colors max-w-[48%]"
                >
                  <FiChevronLeft size={14} />
                  <span className="truncate">{prevItem.feature}</span>
                </Link>
              ) : (
                <span />
              )}

              {nextItem && (
                <Link
                  to={`/estimate/${nextItem._id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 hover:border-primary hover:text-primary transition-colors max-w-[48%]"
                >
                  <span className="truncate">{nextItem.feature}</span>
                  <FiChevronRight size={14} />
                </Link>
              )}
            </section>
          </>
        )}
      </main>
    </motion.div>
  );
};

export default EstimateDetailPage;
