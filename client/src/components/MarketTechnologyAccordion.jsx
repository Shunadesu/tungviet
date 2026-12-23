import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MarketSectionHeading from './MarketSectionHeading';
import MarketAccordionItem from './MarketAccordionItem';

/**
 * Mục "03 / TECHNOLOGIES": cùng kiểu accordion như Ứng dụng, ẩn nếu rỗng.
 * Có nút "Chi tiết" để mở modal thông số kỹ thuật hiện có.
 */
const MarketTechnologyAccordion = ({
  technologies = [],
  lang,
  onShowProducts,
  onOpenDetails,
}) => {
  const { t } = useTranslation();
  const [openId, setOpenId] = useState(null);

  const defaultOpenId = useMemo(
    () => (technologies[0]?._id ? String(technologies[0]._id) : null),
    [technologies]
  );
  const activeId = openId ?? defaultOpenId;

  if (technologies.length === 0) return null;

  return (
    <section
      id="market-technologies"
      aria-labelledby="market-technologies-title"
      className="container-page py-10 md:py-14 scroll-mt-24 border-t border-gray-100"
    >
      <div id="market-technologies-title">
        <MarketSectionHeading
          index={3}
          label={t('market.sections.technologies')}
          subtitle={t('market.accordion.technologiesSubtitle')}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-100 bg-white px-4 md:px-6 shadow-soft">
        {technologies.map((tech, index) => {
          const key = String(tech._id || index);
          return (
            <MarketAccordionItem
              key={key}
              item={{ ...tech, productLineEntries: [] }}
              index={index}
              lang={lang}
              isOpen={activeId === key}
              onToggle={() =>
                setOpenId((prev) => ((prev ?? defaultOpenId) === key ? '' : key))
              }
              onShowProducts={onShowProducts}
              onOpenDetails={onOpenDetails}
              showDetailsButton
            />
          );
        })}
      </div>
    </section>
  );
};

export default MarketTechnologyAccordion;
