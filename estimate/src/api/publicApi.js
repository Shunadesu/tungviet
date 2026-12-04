import axiosClient from './axiosClient';

/**
 * API public — dùng cho dữ liệu hiển thị công khai (không cần token).
 * Giống `client/src/api/publicApi.js` để hai app dùng chung nguồn dữ liệu.
 */
export const publicApi = {
  getSiteConfig: (lang = 'vi') =>
    axiosClient.get('/public/site-config', { params: { lang } }),
};

export default publicApi;
