const baseShimmer =
  'relative overflow-hidden bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] animate-[shimmer_1.4s_ease-in-out_infinite]';

const Skeleton = ({ variant = 'text', width, height, className = '', style = {} }) => {
  const sizeStyle = {
    width: width || undefined,
    height: height || undefined,
    ...style,
  };

  const cls = `${baseShimmer} ${className}`;

  if (variant === 'rect') {
    return <span className={`${cls} inline-block rounded`} style={sizeStyle} aria-hidden="true" />;
  }

  if (variant === 'card') {
    return (
      <span
        className={`${cls} inline-block rounded-lg border border-gray-200`}
        style={sizeStyle}
        aria-hidden="true"
      />
    );
  }

  return (
    <span className={`${cls} inline-block rounded h-3`} style={sizeStyle} aria-hidden="true" />
  );
};

/** Vùng chờ của trang báo giá: khung bảng dữ liệu (khớp bề rộng với bảng thật). */
const EstimateSkeleton = ({ rows = 8, columns = 8 }) => (
  <div className="card p-0 overflow-hidden">
    <div className="table-scroll">
      <table className="w-full min-w-[1538px] table-fixed">
        <colgroup>
          <col className="w-[64px]" />
          <col className="w-[260px]" />
          <col className="w-[320px]" />
          <col className="w-[360px]" />
          <col className="w-[120px]" />
          <col className="w-[150px]" />
          <col className="w-[160px]" />
          <col className="w-[104px]" />
        </colgroup>
        <thead>
          <tr className="table-header">
            {Array.from({ length: columns }).map((_, idx) => (
              <th key={idx} className="px-3 py-2 whitespace-nowrap">
                <Skeleton variant="rect" height={10} width="70%" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <tr key={rowIdx} className="border-b border-gray-100">
              {Array.from({ length: columns }).map((__, colIdx) => (
                <td key={colIdx} className="px-3 py-3">
                  <Skeleton
                    variant="rect"
                    height={10}
                    width={`${55 + ((rowIdx + colIdx) % 4) * 10}%`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default EstimateSkeleton;
export { Skeleton };
