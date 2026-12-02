import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { INTERNAL_ROLES } from '../middlewares/auth.js';

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

const toPublicUser = (user) => ({
  _id: user._id,
  name: user.name,
  company: user.company || '',
  phone: user.phone || '',
  email: user.email,
  role: user.role,
});

export const authService = {
  /**
   * Đăng nhập dành riêng cho tài khoản nội bộ (quản trị viên / biên tập viên).
   * Trang khách hàng không có tài khoản nên không có luồng đăng nhập/đăng ký.
   */
  async login({ email, password }) {
    const user = await User.findOne({ email });
    if (!user) {
      throw AppError.unauthorized('Email hoặc mật khẩu không đúng', 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw AppError.unauthorized('Email hoặc mật khẩu không đúng', 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw AppError.unauthorized('Tài khoản đã bị vô hiệu hóa', 'ACCOUNT_DISABLED');
    }

    if (!INTERNAL_ROLES.includes(user.role)) {
      throw AppError.forbidden('Bạn không có quyền truy cập trang quản trị', 'NOT_ADMIN');
    }

    const token = signToken(user._id);
    return { user: toPublicUser(user), token };
  },
};
