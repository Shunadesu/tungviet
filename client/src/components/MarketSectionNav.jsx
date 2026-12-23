import { useEffect, useRef, useState } from 'react';
import { FiBookOpen, FiCpu, FiPackage, FiShoppingBag } from 'react-icons/fi';

const ICONS = {
  overview: FiBookOpen,
  technologies: FiCpu,
  applications: FiPackage,
  products: FiShoppingBag,
};

/**
 * Thanh điều hướng nhanh giữa các section của trang chi tiết thị trường.
 *
 * Nội dung từng section luôn hiển thị đầy đủ bên dưới (không còn ẩn/hiện như
 * tab), thanh này chỉ cuộn tới section tương ứng và làm nổi bật section đang
 * xem trong khung nhìn.
 */
const MarketSectionNav = ({ sections = [], counts = {}, labelClassName = '' }) => {
  const containerRef = useRef(null);
  const buttonRefs = useRef({});
  const [activeId, setActiveId] = useState(sections[0]?.id || '');
  const [underline, setUnderline] = useState({ left: 0, width: 0 });

  /* Đo vị trí gạch chân dưới mục đang active. */
  useEffect(() => {
    const measure = () => {
      const el = buttonRefs.current[activeId];
      const container = containerRef.current;
      if (!el || !container) return;
      const elRect = el.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      setUnderline({
        left: elRect.left - containerRect.left,
        width: elRect.width,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeId, sections]);

  /* Section nào đang nằm trong khung nhìn thì làm nổi bật mục tương ứng. */
  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.elementId))
      .filter(Boolean);
    if (elements.length === 0) return undefined;

    const idByElement = new Map(
      sections.map((section) => [section.elementId, section.id])
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const id = visible[0] && idByElement.get(visible[0].target.id);
        if (id) setActiveId(id);
      },
      { rootMargin: '-140px 0px -55% 0px', threshold: 0 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (section) => {
    const el = document.getElementById(section.elementId);
    setActiveId(section.id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleKeyDown = (e, index) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const direction = e.key === 'ArrowRight' ? 1 : -1;
    const next = (index + direction + sections.length) % sections.length;
    scrollToSection(sections[next]);
    buttonRefs.current[sections[next].id]?.focus();
  };

  return (
    <div className="sticky top-16 z-30 bg-white/95 backdrop-blur border-b border-gray-200">
      <nav
        ref={containerRef}
        aria-label="Market detail sections"
        className="container-page relative flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-thin"
      >
        {sections.map((section, index) => {
          const Icon = ICONS[section.id] || FiBookOpen;
          const count = counts[section.id];
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              ref={(node) => {
                if (node) buttonRefs.current[section.id] = node;
              }}
              type="button"
              aria-current={isActive ? 'true' : undefined}
              tabIndex={0}
              onClick={() => scrollToSection(section)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative inline-flex items-center gap-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-t-md ${
                isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon size={15} className="opacity-80" />
              <span className={labelClassName}>{section.label}</span>
              {typeof count === 'number' && count > 0 && (
                <span
                  className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}

        <span
          aria-hidden="true"
          className="absolute bottom-0 h-[2px] bg-primary rounded-full transition-all duration-200 ease-out"
          style={{
            left: `${underline.left}px`,
            width: `${underline.width}px`,
          }}
        />
      </nav>
    </div>
  );
};

export default MarketSectionNav;
