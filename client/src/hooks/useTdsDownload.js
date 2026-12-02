import { useCallback } from 'react';
import { useTdsDownloadContext } from '../context/TdsDownloadContext';

/**
 * Mở file TDS: khách nhập thông tin liên hệ trong modal trước, sau đó file
 * được tải và lượt tải được ghi nhận kèm thông tin liên hệ.
 */
export const useTdsDownload = () => {
  const { requestDownload } = useTdsDownloadContext();

  const download = useCallback(
    (e, { productId, tdsUrl }) => {
      e?.preventDefault?.();
      if (!productId || !tdsUrl) return;
      requestDownload({ productId, tdsUrl });
    },
    [requestDownload]
  );

  return { download };
};

export default useTdsDownload;
