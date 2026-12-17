import { useEffect, useState } from 'react';
import { FiArrowLeft, FiVideo } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import HeaderWithBreadcrumb from './HeaderWithBreadcrumb';
import SEO from '../../components/SEO';
import adminApi from '../../api/adminApi';
import StrengthsTab from './StrengthsTab';
import { useNotification } from '../../context/NotificationContext';

/**
 * HomeContentSettings - cấu hình section "Our Strengths" của trang chủ.
 * Chỉ gồm một tab duy nhất: tiêu đề, heading, video (YouTube/upload) và
 * danh sách điểm mạnh (thêm/xoá/sắp xếp).
 */
const HomeContentSettings = () => {
  const [loading, setLoading] = useState(true);
  const [strengths, setStrengths] = useState(null);
  const { addNotification } = useNotification();

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.getSiteConfig();
        const data = res?.data?.data || {};
        setStrengths(data.strengths || null);
      } catch (err) {
        addNotification('Không tải được cấu hình', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [addNotification]);

  return (
    <>
      <SEO
        title="Our Strengths"
        description="Cấu hình section Our Strengths trên trang chủ"
        url="/settings/appearance/home-content"
      />
      <HeaderWithBreadcrumb
        title="Our Strengths"
        breadcrumbs={[
          { label: 'Cài đặt giao diện', path: '/settings/appearance' },
          { label: 'Our Strengths' },
        ]}
        actions={
          <Link
            to="/settings/appearance"
            className="btn-secondary flex items-center gap-1.5 text-xs"
          >
            <FiArrowLeft size={14} />
            Quay lại
          </Link>
        }
      />
      <div className="p-4 max-w-5xl mx-auto space-y-4">
        <div className="flex gap-2 border-b">
          <span className="px-3 py-2 text-xs font-medium flex items-center gap-1 border-b-2 -mb-px border-primary text-primary">
            <FiVideo size={12} />
            Our Strengths
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : (
          <StrengthsTab initial={strengths} onSave={setStrengths} />
        )}
      </div>
    </>
  );
};

export default HomeContentSettings;
