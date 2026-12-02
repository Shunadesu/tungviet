import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import TdsDownloadModal from '../components/TdsDownloadModal';

const TdsDownloadContext = createContext(null);

const EMPTY_CONTACT = { name: '', email: '', phone: '', company: '' };

/**
 * Quản lý luồng tải file TDS cho khách chưa có tài khoản.
 *
 * Trước khi tải, khách phải điền thông tin liên hệ (họ tên, email, số điện
 * thoại, công ty). Thông tin này được gửi lên API để ghi nhận lượt tải kèm
 * thông tin liên hệ, giúp đội ngũ tư vấn liên hệ lại khách.
 */
export const TdsDownloadProvider = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(null);
  // Giữ lại thông tin đã nhập để lần tải sau không phải nhập lại từ đầu.
  const [contact, setContact] = useState(EMPTY_CONTACT);

  const requestDownload = useCallback(({ productId, tdsUrl }) => {
    if (!productId || !tdsUrl) return;
    setTarget({ productId, tdsUrl });
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setTarget(null);
  }, []);

  const handleSuccess = useCallback((values) => {
    setContact(values);
  }, []);

  const value = useMemo(
    () => ({ requestDownload, open, close, contact }),
    [requestDownload, open, close, contact]
  );

  return (
    <TdsDownloadContext.Provider value={value}>
      {children}
      <TdsDownloadModal
        open={open}
        target={target}
        initialContact={contact}
        onClose={close}
        onSuccess={handleSuccess}
      />
    </TdsDownloadContext.Provider>
  );
};

export const useTdsDownloadContext = () => {
  const ctx = useContext(TdsDownloadContext);
  if (!ctx) throw new Error('useTdsDownloadContext phải nằm trong TdsDownloadProvider');
  return ctx;
};

export default TdsDownloadContext;
