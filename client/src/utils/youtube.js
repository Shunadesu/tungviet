/**
 * Tiện ích xử lý link YouTube cho section "Our Strengths".
 *
 * Hỗ trợ các dạng phổ biến:
 *  - https://www.youtube.com/watch?v=VIDEO_ID
 *  - https://youtu.be/VIDEO_ID
 *  - https://www.youtube.com/shorts/VIDEO_ID
 *  - https://www.youtube.com/embed/VIDEO_ID
 *  - https://www.youtube.com/live/VIDEO_ID
 */

const ID_PATTERNS = [
  /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/i,
  /(?:youtu\.be\/)([\w-]{11})/i,
  /(?:youtube\.com\/shorts\/)([\w-]{11})/i,
  /(?:youtube\.com\/embed\/)([\w-]{11})/i,
  /(?:youtube\.com\/live\/)([\w-]{11})/i,
];

export const parseYoutubeId = (url) => {
  const value = String(url || '').trim();
  if (!value) return null;
  for (const re of ID_PATTERNS) {
    const match = value.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
};

export const getYoutubeThumbnail = (url) => {
  const id = parseYoutubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
};

export const getYoutubeEmbedUrl = (url) => {
  const id = parseYoutubeId(url);
  return id
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
    : '';
};

export default parseYoutubeId;
