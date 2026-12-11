/**
 * Animation tokens for the homepage hero section.
 *
 * The hero is now a standalone section: an image Swiper with the slide title
 * crossfading underneath. Only the crossfade preset is needed here so the
 * timing stays in one place.
 */

export const HERO_TITLE_CROSSFADE = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: 'easeOut' },
};

export default { HERO_TITLE_CROSSFADE };
