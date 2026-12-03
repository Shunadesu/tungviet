import axiosClient from './axiosClient';

export const estimateApi = {
  // Đăng nhập (dùng chung route của admin — chỉ cho role admin/editor)
  login: (data) => axiosClient.post('/auth/login', data),

  // Danh sách báo giá (công khai)
  getEstimates: () => axiosClient.get('/estimates'),
  getEstimate: (id) => axiosClient.get(`/estimates/${id}`),

  // Ghi (cần token admin/editor)
  createEstimate: (data) => axiosClient.post('/estimates/item', data),
  updateEstimate: (id, data) => axiosClient.put(`/estimates/item/${id}`, data),
  deleteEstimate: (id) => axiosClient.delete(`/estimates/item/${id}`),
};

export default estimateApi;
