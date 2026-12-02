import { authService } from '../services/auth.service.js';
import { apiResponse } from '../utils/apiResponse.js';

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return apiResponse.ok(res, result, 'Đăng nhập thành công');
  } catch (err) {
    next(err);
  }
};
