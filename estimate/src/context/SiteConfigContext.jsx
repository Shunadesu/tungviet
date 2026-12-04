import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import publicApi from '../api/publicApi';

/**
 * Cấu hình site cho app báo giá.
 *
 * App báo giá chỉ cần logo (ảnh upload từ Admin → Cài đặt → Giao diện → Logo)
 * để dùng cho header. Logo được lấy từ endpoint public `/public/site-config`
 * — cùng nguồn với app client nên đổi logo trong Admin là cả hai app cập nhật.
 *
 * Không dùng dữ liệu giả: khi API lỗi thì `logoUrl` = null và giao diện
 * hiển thị fallback (icon mặc định).
 */
const SiteConfigContext = createContext({
  logoUrl: null,
  faviconUrl: null,
  loading: true,
  refresh: () => {},
});

export const SiteConfigProvider = ({ children }) => {
  const [logoUrl, setLogoUrl] = useState(null);
  const [faviconUrl, setFaviconUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await publicApi.getSiteConfig('vi');
      const data = res?.data?.data || {};
      setLogoUrl(data.logoUrl || null);
      setFaviconUrl(data.faviconUrl || null);
    } catch {
      // Không chặn render — header dùng fallback khi thiếu logo.
      setLogoUrl(null);
      setFaviconUrl(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return (
    <SiteConfigContext.Provider
      value={{ logoUrl, faviconUrl, loading, refresh: fetchConfig }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => useContext(SiteConfigContext);

export default SiteConfigContext;
