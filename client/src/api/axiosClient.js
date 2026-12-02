import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

/**
 * Client của trang khách hàng: mọi API đều công khai, không cần token.
 * (Token chỉ dùng cho trang quản trị, nằm ở app `admin` riêng biệt.)
 */
axiosClient.interceptors.request.use(
  (config) => {
    if (!(config.data instanceof FormData) && !config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }

    let lang = null;
    try {
      lang = localStorage.getItem('locale');
    } catch (_) {}
    if (!lang) {
      const path = window.location?.pathname || '';
      const seg = path.split('/').filter(Boolean)[0];
      if (seg === 'vi' || seg === 'en') lang = seg;
    }
    if (lang) {
      config.headers['Accept-Language'] = lang;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosClient;
