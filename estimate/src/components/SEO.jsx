import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSiteConfig } from '../context/SiteConfigContext';

/**
 * SEO bản public — trang báo giá được index (index, follow), khác với bản
 * trong admin (noindex) vì trang này dành cho khách xem.
 */
const SEO = ({
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  noindex = false,
}) => {
  const { faviconUrl } = useSiteConfig();

  // Favicon lấy từ Admin (Cài đặt → Giao diện → Favicon) — cùng nguồn với app client.
  useEffect(() => {
    if (!faviconUrl) return;
    const existing = document.querySelector("link[rel='icon']");
    if (existing) {
      existing.href = faviconUrl;
    } else {
      const link = document.createElement('link');
      link.rel = 'icon';
      link.href = faviconUrl;
      document.head.appendChild(link);
    }
  }, [faviconUrl]);

  const siteName = 'Tung Viet';
  const defaultTitle = 'Báo giá dự án | Tung Viet';
  const defaultDescription =
    'Bảng báo giá dự án Tung Viet: hạng mục, yêu cầu, mô tả chi tiết, số giờ và số ngày ước tính kèm thành tiền.';
  const siteUrl = 'https://tungviet.fun';

  const finalTitle = title ? `${title} | ${siteName}` : defaultTitle;
  const finalDescription = description || defaultDescription;
  const finalUrl = url ? `${siteUrl}${url}` : siteUrl;
  const finalImage = image || `${siteUrl}/og-image.jpg`;

  return (
    <Helmet>
      <html lang="vi" />
      <title>{finalTitle}</title>
      <meta name="title" content={finalTitle} />
      <meta name="description" content={finalDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <link rel="canonical" href={finalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={finalUrl} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="vi_VN" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:url" content={finalUrl} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={finalImage} />
    </Helmet>
  );
};

export default SEO;
