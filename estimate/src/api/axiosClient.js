import axios from 'axios';

const TOKEN_KEY = 'estimateToken';

const isFormData = (value) =>
  typeof FormData !== 'undefined' && (
    value instanceof FormData || Object.prototype.toString.call(value) === '[object FormData]'
  );

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

/**
 * Báo cho app biết token vừa hết hạn / bị server từ chối.
 * App báo giá là trang công khai nên không redirect sang /login —
 * chỉ cần xoá token cục bộ và đóng giao diện "đang đăng nhập".
 */
const notifyUnauthorized = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('estimateUser');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('estimate:unauthorized'));
  }
};

axiosClient.interceptors.request.use(
  (config) => {
    if (isFormData(config.data)) {
      config.headers?.delete?.('Content-Type');
      if (config.headers) delete config.headers['Content-Type'];
    } else if (!config.headers?.['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      notifyUnauthorized();
    }
    return Promise.reject(error);
  }
);

export { TOKEN_KEY };
export default axiosClient;
