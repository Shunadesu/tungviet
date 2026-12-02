import mongoose from 'mongoose';
import mongooseDelete from 'mongoose-delete';

const orderSchema = new mongoose.Schema({
  // Trang khách hàng không có tài khoản nên mọi đơn hàng đều để 'guest'.
  // userId giữ lại dạng chuỗi để không phải migrate các đơn cũ trong DB.
  userId: {
    type: String,
    default: 'guest'
  },
  userName: {
    type: String,
    default: ''
  },
  userEmail: {
    type: String,
    default: ''
  },
  userPhone: {
    type: String,
    default: ''
  },
  userAddress: {
    type: String,
    default: ''
  },
  orderDate: {
    type: Date,
    default: Date.now
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  note: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

orderSchema.index({ userId: 1, orderDate: -1 });
orderSchema.index({ status: 1, orderDate: -1 });
orderSchema.index({ userEmail: 1 });
orderSchema.index({ userPhone: 1 });
orderSchema.index({ createdAt: -1 }); // used by admin dashboard stats — must cover recentOrders query
orderSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: 'all' });

const Order = mongoose.model('Order', orderSchema);

export default Order;