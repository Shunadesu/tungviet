import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MarketSectionHeading from './MarketSectionHeading';
import MarketAccordionItem from './MarketAccordionItem';
import EmptyState from './EmptyState';
import { FiBox } from 'react-icons/fi';

/**
 * Mục "02 / APPLICATIONS": accordion từng ứng dụng. Mục đầu tiên mở sẵn.
 */
const MarketApplicationAccordion = ({
  applications = [],
  lang,
  onShowProducts,
  onOpenDetails,
}) => {
  const { t } = useTranslation();
  const [openId, setOpenId] = useState(() =>
    applications[0]?._id ? String(applications[0]._id) : null
  );

  const defaultOpenId = useMemo(
    () => (applications[0]?._id ? String(applications[0]._id) : null),
    [applications]
  );

  const activeId = openId ?? defaultOpenId;

  return (
    <section
      id="market-applications"
      aria-labelledby="market-applications-title"
      className="container-page py-10 md:py-14 scroll-mt-24 border-t border-gray-100"
    >
      <div id="market-applications-title">
        <MarketSectionHeading
          index={2}
          label={t('market.sections.applications')}
          subtitle={t('market.accordion.applicationsSubtitle')}
        />
      </div>

      {applications.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={FiBox} title={t('market.noApplications')} />
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white px-4 md:px-6 shadow-soft">
          {applications.map((app, index) => {
            const key = String(app._id || index);
            return (
              <MarketAccordionItem
                key={key}
                item={app}
                index={index}
                lang={lang}
                isOpen={activeId === key}
                onToggle={() =>
                  setOpenId((prev) =>
                    (prev ?? defaultOpenId) === key ? '' : key
                  )
                }
                onShowProducts={onShowProducts}
                onOpenDetails={onOpenDetails}
              />
            );
          })}
        </div>
      )}

      {applications.length > 0 && (
        <p className="mt-4 text-xs text-slate-400 italic">
          {t('market.accordion.applicationsNote')}
        </p>
      )}
    </section>
  );
};

export default MarketApplicationAccordion;
