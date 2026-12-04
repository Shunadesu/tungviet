import { useState, useEffect } from 'react';
import { FiLogIn } from 'react-icons/fi';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';

/**
 * Modal đăng nhập cho tài khoản nội bộ (admin / editor).
 * Dùng chung route `POST /api/auth/login` với app admin.
 *
 * `onSuccess` được gọi sau khi đăng nhập thành công — dùng để tiếp tục
 * thao tác mà khách vừa yêu cầu (VD: bấm "Sửa" thì mở luôn form sửa).
 */
const LoginModal = ({ isOpen, onClose, onSuccess }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset form mỗi lần mở modal
  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setPassword('');
      setError('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={loading ? () => {} : onClose} title="Đăng nhập" size="sm">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="admin@zuna.vn"
            autoComplete="username"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary text-xs disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2 text-xs px-3 py-1.5 disabled:opacity-60"
          >
            <FiLogIn size={14} />
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed">
          Trang báo giá xem công khai. Chỉ tài khoản nội bộ (quản trị viên / biên tập viên)
          mới có thể thêm, sửa hoặc xoá hạng mục.
        </p>
      </form>
    </Modal>
  );
};

export default LoginModal;
