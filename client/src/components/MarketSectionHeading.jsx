/**
 * Tiêu đề mục đánh số cho trang chi tiết thị trường, dạng "01 / OVERVIEW".
 */
const MarketSectionHeading = ({
  index,
  label,
  title,
  subtitle,
  className = '',
}) => {
  const number = String(index).padStart(2, '0');
  return (
    <div className={className}>
      <p className="heading-eyebrow flex items-center gap-2">
        <span>{number}</span>
        <span aria-hidden="true" className="text-gray-300">
          /
        </span>
        <span>{label}</span>
      </p>
      {title && <h2 className="heading-section mt-2">{title}</h2>}
      {subtitle && (
        <p className="text-sm md:text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default MarketSectionHeading;
