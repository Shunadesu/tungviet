import { orderService } from '../../services/order.service.js';
import { apiResponse } from '../../utils/apiResponse.js';

export const createOrder = async (req, res, next) => {
  try {
    const order = await orderService.create(req.body);
    return apiResponse.created(res, order, 'Đặt hàng thành công');
  } catch (err) {
    next(err);
  }
};
