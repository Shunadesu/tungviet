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

/** Vùng chờ của trang báo giá: 4 thẻ thống kê + bảng. */
const EstimateSkeleton = ({ rows = 8, columns = 7 }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card p-3 flex items-center gap-3">
          <Skeleton variant="rect" width={36} height={36} />
          <div className="flex-1 space-y-2">
            <Skeleton width="60%" />
            <Skeleton width="40%" />
          </div>
        </div>
      ))}
    </div>

    <div className="card p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="table-header">
              {Array.from({ length: columns }).map((_, idx) => (
                <th key={idx} className="px-3 py-2">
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
  </div>
);

export default EstimateSkeleton;
export { Skeleton };
