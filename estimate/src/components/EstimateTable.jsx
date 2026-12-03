import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import RichText from './RichText';

export const COMPLEXITY_OPTIONS = [
  { value: 'Low', label: 'Low', color: 'bg-green-100 text-green-800' },
  { value: 'Medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'High', label: 'High', color: 'bg-red-100 text-red-800' },
];

export const GROUP_OPTIONS = [
  { value: 'Phát triển website', color: 'bg-blue-50 text-blue-700' },
  { value: 'Dịch vụ nội dung song ngữ', color: 'bg-purple-50 text-purple-700' },
  { value: 'Dịch vụ phát sinh (tuỳ chọn)', color: 'bg-gray-100 text-gray-600' },
];

export const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(value) || 0);

export const ComplexityBadge = ({ value }) => {
  const option =
    COMPLEXITY_OPTIONS.find((opt) => opt.value === value) || COMPLEXITY_OPTIONS[1];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${option.color}`}
    >
      {option.label}
    </span>
  );
};

/** Nhãn nhóm hạng mục (màu nhạt, hiển thị dưới tên hạng mục). */
export const GroupBadge = ({ value }) => {
  if (!value) return null;
  const option = GROUP_OPTIONS.find((opt) => opt.value === value);
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${
        option ? option.color : 'bg-gray-100 text-gray-600'
      }`}
    >
      {value}
    </span>
  );
};

/**
 * Bảng báo giá.
 * Cột "Thao tác" chỉ hiện khi `canEdit` = true (người dùng đã đăng nhập nội bộ).
 */
const EstimateTable = ({ items, totals, canEdit, onEdit, onDelete, deletingId }) => {
  return (
    <div className="card overflow-hidden p-0">
      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          Chưa có hạng mục báo giá nào
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="table-header">
                <th className="px-3 py-2 w-14 text-center">STT</th>
                <th className="px-3 py-2 text-left">Hạng mục</th>
                <th className="px-3 py-2 text-left w-[24%]">Yêu cầu</th>
                <th className="px-3 py-2 text-left w-[28%]">Mô tả</th>
                <th className="px-3 py-2 w-28 text-center">Độ phức tạp</th>
                <th className="px-3 py-2 w-32 text-right">Đơn giá (VND)</th>
                <th className="px-3 py-2 w-32 text-right">Thành tiền</th>
                {canEdit && <th className="px-3 py-2 w-24 text-right">Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="table-row align-top">
                  <td className="px-3 py-2 text-center text-xs font-medium text-gray-700">
                    {item.stt}
                  </td>
                  <td className="px-3 py-2">
                    <div className="text-xs font-medium text-gray-800 leading-snug">
                      {item.feature}
                    </div>
                    {item.featureEn && (
                      <div className="text-[10px] text-gray-400 mt-0.5 italic">
                        {item.featureEn}
                      </div>
                    )}
                    <div className="mt-1 flex flex-wrap gap-1">
                      <GroupBadge value={item.group} />
                    </div>
                    {item.notes && (
                      <div className="text-[10px] text-gray-400 mt-0.5">{item.notes}</div>
                    )}
                    {item.product && (
                      <div className="text-[10px] text-gray-400 mt-0.5">{item.product}</div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-xs text-gray-600">
                    {item.requirement ? (
                      <RichText html={item.requirement} clamp={4} fallback="—" />
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-xs text-gray-600">
                    {item.description ? (
                      <RichText html={item.description} clamp={5} fallback="—" />
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <ComplexityBadge value={item.complexity} />
                  </td>
                  <td className="px-3 py-2 text-xs text-right text-gray-600 whitespace-nowrap">
                    {item.hourlyRate ? formatCurrency(item.hourlyRate) : '—'}
                  </td>
                  <td className="px-3 py-2 text-xs text-right font-semibold text-gray-900 whitespace-nowrap">
                    {formatCurrency(item.totalCost)}
                  </td>
                  {canEdit && (
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          className="p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors"
                          title="Sửa"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          disabled={deletingId === item._id}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-40"
                          title="Xóa"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-primary-50/60">
                <td
                  className="px-3 py-2 text-center text-xs font-semibold text-gray-700"
                  colSpan={4}
                >
                  Tổng cộng
                </td>
                <td className="px-3 py-2" />
                <td className="px-3 py-2 text-xs text-right font-bold text-primary whitespace-nowrap">
                  {formatCurrency(totals.cost)}
                </td>
                {canEdit && <td className="px-3 py-2" />}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

export default EstimateTable;
