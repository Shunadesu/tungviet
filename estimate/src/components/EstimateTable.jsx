import { FiEdit2, FiTrash2, FiChevronRight } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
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
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${option.color}`}
    >
      {option.label}
    </span>
  );
};

/** Nhãn nhóm hạng mục (màu nhạt, hiển thị cạnh tên hạng mục). */
export const GroupBadge = ({ value }) => {
  if (!value) return null;
  const option = GROUP_OPTIONS.find((opt) => opt.value === value);
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-medium ${
        option ? option.color : 'bg-gray-100 text-gray-600'
      }`}
    >
      {value}
    </span>
  );
};

/**
 * Bảng báo giá.
 *
 * Bảng gồm 18 hạng mục chia làm 3 nhóm: "Phát triển website" (11 mục),
 * "Dịch vụ nội dung song ngữ" (3 mục) và "Dịch vụ phát sinh (tuỳ chọn)"
 * (4 mục, không tính vào tổng). Tổng gói: 9.000.000 đ.
 *
 * Cột "Thao tác" luôn hiện để khách có thể bấm "Sửa"/"Xóa". Khi chưa đăng nhập,
 * thao tác đó sẽ mở form đăng nhập (xử lý ở `EstimatePage`).
 *
 * Bấm vào STT hoặc tên hạng mục sẽ mở trang chi tiết của hạng mục đó
 * (`/estimate/:id`).
 *
 * Bảng có bề rộng cố định (xem `<colgroup>`): nội dung dài ở cột "Yêu cầu" /
 * "Mô tả" được cắt còn tối đa 3 dòng kèm dấu "…", nhờ vậy mỗi hàng gọn đều.
 * Khi màn hình hẹp hơn bảng thì vùng `.table-scroll` cho phép trượt ngang.
 */
const EstimateTable = ({ items, totals, onEdit, onDelete, deletingId }) => {
  const navigate = useNavigate();

  const goDetail = (item) => {
    navigate(`/estimate/${item._id}`);
  };

  return (
    <div className="card overflow-hidden p-0">
      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          Chưa có hạng mục báo giá nào
        </div>
      ) : (
        <>
          <div className="table-scroll">
            <table className="w-full min-w-[1388px] table-fixed">
              <colgroup>
                <col className="w-[64px]" />
                <col className="w-[260px]" />
                <col className="w-[320px]" />
                <col className="w-[360px]" />
                <col className="w-[120px]" />
                <col className="w-[160px]" />
                <col className="w-[104px]" />
              </colgroup>
              <thead>
                <tr className="table-header">
                  <th className="px-3 py-2 whitespace-nowrap text-center">STT</th>
                  <th className="px-3 py-2 whitespace-nowrap text-left">Hạng mục</th>
                  <th className="px-3 py-2 whitespace-nowrap text-left">Yêu cầu</th>
                  <th className="px-3 py-2 whitespace-nowrap text-left">Mô tả</th>
                  <th className="px-3 py-2 whitespace-nowrap text-center">
                    Độ phức tạp
                  </th>
                  <th className="px-3 py-2 whitespace-nowrap text-right">Thành tiền</th>
                  <th className="px-3 py-2 whitespace-nowrap text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="table-row align-top">
                    <td className="px-3 py-2 text-center text-xs font-medium text-gray-700">
                      <button
                        type="button"
                        onClick={() => goDetail(item)}
                        title="Xem chi tiết"
                        className="inline-flex items-center gap-0.5 whitespace-nowrap rounded px-1 py-0.5 text-primary hover:bg-primary-50 transition-colors"
                      >
                        {item.stt}
                        <FiChevronRight size={11} />
                      </button>
                    </td>

                    {/* Hạng mục — 3 hàng: Tên (VI) / Tên (EN) / Nhóm + Ghi chú + Sản phẩm */}
                    <td className="px-3 py-2">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => goDetail(item)}
                          title="Xem chi tiết"
                          className="text-left text-xs font-medium text-gray-800 leading-snug hover:text-primary hover:underline transition-colors"
                        >
                          {item.feature}
                        </button>
                        {item.featureEn && (
                          <span className="text-[10px] text-gray-400 italic">
                            {item.featureEn}
                          </span>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <GroupBadge value={item.group} />
                          {item.notes && (
                            <span className="text-[10px] text-gray-400">{item.notes}</span>
                          )}
                          {item.product && (
                            <span className="text-[10px] text-gray-400">{item.product}</span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Yêu cầu / Mô tả — tối đa 3 dòng, cắt bằng "…" */}
                    <td className="px-3 py-2 text-xs text-gray-600">
                      {item.requirement ? (
                        <RichText
                          html={item.requirement}
                          clamp={3}
                          className="rich-text-clamp"
                          fallback="—"
                        />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-600">
                      {item.description ? (
                        <RichText
                          html={item.description}
                          clamp={3}
                          className="rich-text-clamp"
                          fallback="—"
                        />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>

                    <td className="px-3 py-2 text-center">
                      <ComplexityBadge value={item.complexity} />
                    </td>
                    <td className="px-3 py-2 text-xs text-right font-semibold text-gray-900 whitespace-nowrap">
                      {formatCurrency(item.totalCost)}
                    </td>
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
                  <td className="px-3 py-2" />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default EstimateTable;
