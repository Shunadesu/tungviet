import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Các vai trò nội bộ được phép truy cập trang quản trị.
export const INTERNAL_ROLES = ['admin', 'editor'];

/**
 * Middleware bảo vệ API quản trị: token hợp lệ + role nội bộ (admin hoặc editor).
 *
 * Trang khách hàng không có tài khoản nên không tồn tại middleware tương ứng —
 * mọi API công khai đều hoạt động cho khách vãng lai.
 */
export const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Người dùng không tồn tại'
      });
    }

    if (!INTERNAL_ROLES.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản đã bị vô hiệu hóa'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token không hợp lệ'
    });
  }
};
