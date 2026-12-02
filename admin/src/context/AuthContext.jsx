import { createContext, useContext, useState, useEffect } from 'react';
import adminApi from '../api/adminApi';
import { useAdminStore } from '../store/adminStore';
import { resetAdminStore } from '../store/helpers/resetStore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('adminUser');
    const token = localStorage.getItem('adminToken');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await adminApi.login({ email, password });
    // Chỉ tài khoản nội bộ (quản trị viên / biên tập viên) được vào trang quản trị.
    if (res.data.success && ['admin', 'editor'].includes(res.data.data.user.role)) {
      localStorage.setItem('adminToken', res.data.data.token);
      localStorage.setItem('adminUser', JSON.stringify(res.data.data.user));
      setUser(res.data.data.user);
      return res.data;
    }
    // Throw a structured error so Login.jsx can read err.response.data.message
    const err = new Error(res.data.message || 'Bạn không có quyền truy cập trang quản trị');
    err.response = { data: res.data };
    err.status = 403;
    throw err;
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    // Clear all cached entity data, filters, selections, notifications,
    // and any in-flight requests from the previous session.
    resetAdminStore(useAdminStore);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
