/**
 * Sinh thang màu CSS (50-950) từ một màu gốc dạng hex.
 *
 * Cách làm: chuyển hex sang HSL, giữ nguyên hue/saturation của màu gốc và
 * chỉ dịch độ sáng (lightness) theo từng bước. Nhờ vậy đổi theme chỉ cần
 * đổi 1 màu gốc mà vẫn có đủ các sắc độ nhạt/đậm cho Tailwind.
 */

const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));

export const hexToRgb = (hex) => {
  const normalized = String(hex || '').replace('#', '').trim();
  const full =
    normalized.length === 3
      ? normalized.split('').map((c) => c + c).join('')
      : normalized.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 20, g: 82, b: 55 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

export const rgbToHex = ({ r, g, b }) =>
  `#${[r, g, b]
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;

export const hexToHsl = (hex) => {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
};

export const hslToHex = ({ h, s, l }) => {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return rgbToHex({ r: v, g: v, b: v });
  }
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const r = hue2rgb(p, q, hn + 1 / 3);
  const g = hue2rgb(p, q, hn);
  const b = hue2rgb(p, q, hn - 1 / 3);
  return rgbToHex({ r: r * 255, g: g * 255, b: b * 255 });
};

// Độ sáng mục tiêu cho từng bậc (giống tinh thần thang màu Tailwind).
const SCALE_STEPS = [
  [50, 96],
  [100, 92],
  [200, 84],
  [300, 74],
  [400, 62],
  [500, 50],
  [600, 42],
  [700, 34],
  [800, 27],
  [900, 21],
  [950, 14],
];

/**
 * Trả về object { 50: '#..', 100: '#..', ..., 950: '#..' } từ màu gốc.
 * Màu gốc được dùng làm bậc 700 để giữ đúng sắc thái thương hiệu.
 */
export const buildScale = (baseHex) => {
  const hsl = hexToHsl(baseHex);
  const scale = {};
  for (const [step, lightness] of SCALE_STEPS) {
    if (step === 700) {
      scale[step] = rgbToHex(hexToRgb(baseHex));
    } else {
      scale[step] = hslToHex({ h: hsl.h, s: hsl.s, l: lightness });
    }
  }
  return scale;
};

/**
 * Chuyển hex sang chuỗi "r g b" để dùng với Tailwind
 * `rgb(var(--primary-700) / <alpha-value>)`.
 */
export const hexToRgbChannels = (hex) => {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
};

export const buildThemeCSSVars = ({ primary, accent }) => {
  const primaryScale = buildScale(primary);
  const accentScale = buildScale(accent);
  const vars = {};
  for (const [step, hex] of Object.entries(primaryScale)) {
    vars[`--primary-${step}`] = hexToRgbChannels(hex);
  }
  for (const [step, hex] of Object.entries(accentScale)) {
    vars[`--accent-${step}`] = hexToRgbChannels(hex);
  }
  return { vars, primaryScale, accentScale };
};

export default buildScale;
