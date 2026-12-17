import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiPlay, FiX } from 'react-icons/fi';
import SectionHeader, { HOME_HEADER_PROPS } from './SectionHeader';
import useHomeSection from '../hooks/useHomeSection';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SUPPORTED_LOCALES } from '../i18n';
import { lockBodyScroll } from '../utils/scrollLock';
import { getYoutubeEmbedUrl, getYoutubeThumbnail, parseYoutubeId } from '../utils/youtube';

const Z_INDEX = 2147483000;

/**
 * Modal phát video của section "Our Strengths".
 * - videoKind = 'upload'  → thẻ <video controls>
 * - videoKind = 'youtube' → iframe youtube-nocookie
 */
const VideoModal = ({ open, onClose, videoUrl, videoKind }) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return undefined;
    return lockBodyScroll();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const isYoutube = videoKind === 'youtube' || (!videoKind && !!parseYoutubeId(videoUrl));
  const embedUrl = isYoutube ? getYoutubeEmbedUrl(videoUrl) : '';
  const canPlay = isYoutube ? !!embedUrl : !!videoUrl;

  const modal = (
    <AnimatePresence>
      {open && (
        <div
          key="strengths-video-root"
          style={{ position: 'fixed', inset: 0, zIndex: Z_INDEX }}
          className="flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label={t('strengths.close')}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 cursor-default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('strengths.videoLabel')}
            className="relative w-full max-w-5xl"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('strengths.close')}
              className="absolute -top-10 right-0 p-2 text-white/80 hover:text-white transition-colors"
            >
              <FiX size={22} />
            </button>

            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl">
              {canPlay &&
                (isYoutube ? (
                  <iframe
                    src={embedUrl}
                    title={t('strengths.videoLabel')}
                    className="h-full w-full"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                ) : (
                  // eslint-disable-next-line jsx-a11y/media-has-caption
                  <video
                    src={videoUrl}
                    className="h-full w-full"
                    controls
                    autoPlay
                    playsInline
                  />
                ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
};

const PlayBadge = () => (
  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg transition-transform duration-300 group-hover:scale-110 md:h-16 md:w-16">
    <FiPlay size={22} className="ml-0.5" />
  </span>
);

/**
 * StrengthsSection - "Our Strengths" ngay dưới hero trang chủ.
 *
 * Bố cục: desktop — cột trái là khung video (bấm để mở modal), cột phải là
 * heading + danh sách điểm mạnh. Mobile — video hiển thị trước danh sách.
 * Toàn bộ nội dung lấy từ Admin
 * (Cài đặt > Nội dung trang chủ > Our Strengths); không hardcode dữ liệu.
 */
const StrengthsSection = () => {
  const { t, i18n } = useTranslation();
  const section = useHomeSection('strengths');
  const { strengths } = useSiteConfig();
  const [videoOpen, setVideoOpen] = useState(false);

  const lang = SUPPORTED_LOCALES.includes(i18n.language) ? i18n.language : 'vi';
  const isEN = lang === 'en';

  const title = strengths?.title || '';
  const heading = strengths?.heading || '';
  const videoUrl = strengths?.videoUrl || '';
  const videoKind = strengths?.videoKind === 'upload' ? 'upload' : 'youtube';
  const items = Array.isArray(strengths?.items)
    ? strengths.items.filter((it) => it && (it.title || it.description))
    : [];

  if (!section.enabled) return null;
  if (!videoUrl && items.length === 0 && !heading) return null;

  const isYoutube = videoKind === 'youtube' || (!videoKind && !!parseYoutubeId(videoUrl));
  const poster = isYoutube ? getYoutubeThumbnail(videoUrl) : '';

  const headerTitle =
    section.title || title || (isEN ? 'Our strengths' : 'Điểm mạnh của Tùng Việt');
  const headerSubtitle = section.subtitle || heading || '';

  return (
    <section className="bg-[#F7F8F4] py-14 md:py-8 lg:py-16">
      <div className="container-page">
        <SectionHeader
          eyebrow={isEN ? 'Our strengths' : 'Điểm mạnh'}
          title={headerTitle}
          subtitle={headerSubtitle}
          {...HOME_HEADER_PROPS}
        />

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Cột phải (desktop): heading + danh sách. Mobile: hiển thị sau video. */}
          {(heading || items.length > 0) && (
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, ease: 'easeOut', delay: 0.08 }}
              className="order-2 lg:order-2"
            >
              {heading && heading !== headerSubtitle && (
                <h3 className="mb-7 text-xl font-bold leading-snug text-slate-900 md:text-2xl">
                  {heading}
                </h3>
              )}

              <ul className="space-y-5">
                {items.map((item, index) => (
                  <motion.li
                    key={item._id || `${item.title}-${index}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.05 * index }}
                    className="flex gap-3"
                  >
                    <span className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-accent-100">
                      <span className="h-2 w-2 rounded-full bg-[#C9A227]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      {item.title && (
                        <p className="text-sm font-bold uppercase tracking-wide text-slate-900">
                          {item.title}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Cột trái (desktop): video. Mobile: hiển thị trước danh sách. */}
          {videoUrl && (
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="order-1 lg:order-1"
            >
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                aria-label={t('strengths.play')}
                className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-primary-50 shadow-card transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                {poster ? (
                  <img
                    src={poster}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  !isYoutube && (
                    // eslint-disable-next-line jsx-a11y/media-has-caption
                    <video
                      src={videoUrl}
                      preload="metadata"
                      muted
                      playsInline
                      className="pointer-events-none h-full w-full object-cover"
                    />
                  )
                )}

                <span className="absolute inset-0 flex items-center justify-center">
                  <PlayBadge />
                </span>

                <span className="absolute bottom-4 left-4 rounded-md bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white md:text-xs">
                  {t('strengths.videoLabel')}
                </span>
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <VideoModal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        videoUrl={videoUrl}
        videoKind={videoKind}
      />
    </section>
  );
};

export default StrengthsSection;
