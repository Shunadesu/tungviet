import axiosClient from './axiosClient';

export const clientApi = {
  createOrder: (data) => axiosClient.post('/client/orders', data),
  /**
   * Ghi nhận lượt tải TDS kèm thông tin liên hệ do khách nhập.
   * Không cần đăng nhập.
   */
  recordTdsDownload: (data) => axiosClient.post('/client/tds-downloads', data),
};

export default clientApi;
