import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import estimateApi from '../api/estimateApi';
import { TOKEN_KEY } from '../api/axiosClient';

const USER_KEY = 'estimateUser';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    const token = localStorage.getItem(TOKEN_KEY);

    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // JSON hỏng (do đổi cấu trúc) → xoá luôn cho sạch.
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    }
    setLoading(false);
  }, []);

  // Token bị server từ chối (401/403) → đưa app về trạng thái khách.
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('estimate:unauthorized', onUnauthorized);
    return () => window.removeEventListener('estimate:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await estimateApi.login({ email, password });
    const data = res?.data;

    if (data?.success && ['admin', 'editor'].includes(data?.data?.user?.role)) {
      localStorage.setItem(TOKEN_KEY, data.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.data.user));
      setUser(data.data.user);
      return data;
    }

    // Ném lỗi có cấu trúc để LoginModal đọc được err.response.data.message
    const err = new Error(data?.message || 'Bạn không có quyền chỉnh sửa báo giá');
    err.response = { data: data || {} };
    err.status = 403;
    throw err;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
