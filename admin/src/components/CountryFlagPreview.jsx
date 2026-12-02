/**
 * Cờ quốc gia dạng SVG cho trang quản trị Admin (tab "Đối tác toàn cầu").
 *
 * Dùng SVG thay vì emoji vì emoji hiển thị khác nhau trên từng hệ điều hành
 * (Windows / macOS / iOS / Android), còn SVG thì nhất quán mọi thiết bị.
 *
 * Nguồn danh sách mã ISO 3166-1 alpha-2 dùng chung với `countryOptions.js`
 * và với phía client (`client/src/components/CountryFlag.jsx`).
 */

/** Tạo đa giác ngôi sao 5 cánh (cờ VN, CN, SG, TR...). */
const starPoints = (cx, cy, outer, inner, rotationDeg = -90) => {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = ((rotationDeg + i * 36) * Math.PI) / 180;
    pts.push(
      `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
    );
  }
  return pts.join(' ');
};

const stripes = (count, colors) =>
  colors.map((color, index) => (
    <rect
      key={color + index}
      x="0"
      y={(16 / count) * index}
      width="24"
      height={16 / count + 0.02}
      fill={color}
    />
  ));

const verticalStripes = (colors) =>
  colors.map((color, index) => (
    <rect
      key={color + index}
      x={(24 / colors.length) * index}
      y="0"
      width={24 / colors.length + 0.02}
      height="16"
      fill={color}
    />
  ));

/** Union Jack dạng đơn giản (dùng cho GB và canton của AU). */
const UnionJack = ({ width = 24, height = 16 }) => (
  <>
    <rect x="0" y="0" width={width} height={height} fill="#012169" />
    <path
      d={`M0,0 L${width},${height} M${width},0 L0,${height}`}
      stroke="#FFFFFF"
      strokeWidth={height * 0.28}
      fill="none"
    />
    <path
      d={`M0,${height} L${width},0`}
      stroke="#C8102E"
      strokeWidth={height * 0.16}
      fill="none"
    />
    <rect x={width * 0.375} y="0" width={width * 0.25} height={height} fill="#FFFFFF" />
    <rect x="0" y={height * 0.375} width={width} height={height * 0.25} fill="#FFFFFF" />
    <rect x={width * 0.4375} y="0" width={width * 0.125} height={height} fill="#C8102E" />
    <rect x="0" y={height * 0.4375} width={width * 0.125} height={height} fill="#C8102E" />
  </>
);

export const COUNTRY_FLAGS = {
  VN: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#DA251D" />
      <polygon points={starPoints(12, 8, 4.2, 1.8)} fill="#FFFF00" />
    </>
  ),
  US: (
    <>
      {stripes(13, Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')))}
      <rect x="0" y="0" width="10" height="7.2" fill="#3C3B6E" />
      {Array.from({ length: 5 }, (_, col) =>
        Array.from({ length: 4 }, (_, row) => (
          <circle
            key={`${col}-${row}`}
            cx={1 + col * 2}
            cy={1 + row * 1.7}
            r="0.45"
            fill="#FFFFFF"
          />
        ))
      )}
    </>
  ),
  JP: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#FFFFFF" />
      <circle cx="12" cy="8" r="5" fill="#BC002D" />
    </>
  ),
  KR: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#FFFFFF" />
      <path
        d="M12 4.6a3.4 3.4 0 0 1 0 6.8 1.7 1.7 0 0 0 0 3.4 3.4 3.4 0 0 0 0-6.8 1.7 1.7 0 0 1 0-3.4z"
        fill="#CD2E3A"
      />
      <path
        d="M12 4.6a3.4 3.4 0 0 0 0 6.8 1.7 1.7 0 0 1 0 3.4 3.4 3.4 0 0 1 0-6.8 1.7 1.7 0 0 0 0-3.4z"
        fill="#0047A0"
      />
      <g fill="#000000">
        <rect x="9.4" y="1.4" width="1.4" height="3.2" />
        <rect x="13.2" y="1.4" width="1.4" height="3.2" />
        <rect x="9.4" y="11.4" width="1.4" height="3.2" />
        <rect x="13.2" y="11.4" width="1.4" height="3.2" />
        <rect x="1.6" y="6.6" width="3.2" height="1.4" />
        <rect x="19.2" y="6.6" width="3.2" height="1.4" />
        <rect x="1.6" y="8" width="3.2" height="1.4" />
        <rect x="19.2" y="8" width="3.2" height="1.4" />
      </g>
    </>
  ),
  CN: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#DE2910" />
      <polygon points={starPoints(4.6, 4.6, 3.4, 1.4)} fill="#FFDE00" />
      <polygon points={starPoints(9.4, 2.4, 1.15, 0.48, -20)} fill="#FFDE00" />
      <polygon points={starPoints(10.6, 6.2, 1.15, 0.48, 15)} fill="#FFDE00" />
      <polygon points={starPoints(7.4, 8.4, 1.15, 0.48, -35)} fill="#FFDE00" />
      <polygon points={starPoints(4.4, 7.6, 1.15, 0.48, -55)} fill="#FFDE00" />
    </>
  ),
  DE: (
    <>
      <rect x="0" y="0" width="24" height="5.33" fill="#000000" />
      <rect x="0" y="5.33" width="24" height="5.34" fill="#DD0000" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#FFCE00" />
    </>
  ),
  FR: verticalStripes(['#002395', '#FFFFFF', '#ED2939']),
  IT: verticalStripes(['#009246', '#FFFFFF', '#CE2B37']),
  ES: (
    <>
      <rect x="0" y="0" width="24" height="4" fill="#AA151B" />
      <rect x="0" y="4" width="24" height="8" fill="#F1BF00" />
      <rect x="0" y="12" width="24" height="4" fill="#AA151B" />
    </>
  ),
  PL: (
    <>
      <rect x="0" y="0" width="24" height="8" fill="#FFFFFF" />
      <rect x="0" y="8" width="24" height="8" fill="#DC143C" />
    </>
  ),
  GB: <UnionJack />,
  NL: (
    <>
      <rect x="0" y="0" width="24" height="5.33" fill="#AE1C28" />
      <rect x="0" y="5.33" width="24" height="5.34" fill="#FFFFFF" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#21468B" />
    </>
  ),
  IN: (
    <>
      <rect x="0" y="0" width="24" height="5.33" fill="#FF9933" />
      <rect x="0" y="5.33" width="24" height="5.34" fill="#FFFFFF" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#138808" />
      <circle cx="12" cy="8" r="2.3" fill="none" stroke="#000080" strokeWidth="0.5" />
    </>
  ),
  SG: (
    <>
      <rect x="0" y="0" width="24" height="8" fill="#EF3340" />
      <rect x="0" y="8" width="24" height="8" fill="#FFFFFF" />
      <circle cx="6.6" cy="5" r="2.7" fill="#FFFFFF" />
      <circle cx="7.9" cy="5" r="2.2" fill="#EF3340" />
      <polygon points={starPoints(12.6, 3.4, 1.05, 0.44)} fill="#FFFFFF" />
      <polygon points={starPoints(15.4, 4.6, 1.05, 0.44, 18)} fill="#FFFFFF" />
      <polygon points={starPoints(16.2, 6.6, 1.05, 0.44, 42)} fill="#FFFFFF" />
      <polygon points={starPoints(13.6, 6.6, 1.05, 0.44, 66)} fill="#FFFFFF" />
      <polygon points={starPoints(11.8, 4.6, 1.05, 0.44, 96)} fill="#FFFFFF" />
    </>
  ),
  MY: (
    <>
      {stripes(14, Array.from({ length: 14 }, (_, i) => (i % 2 === 0 ? '#CC0001' : '#FFFFFF')))}
      <rect x="0" y="0" width="10" height="8" fill="#010066" />
      <circle cx="5" cy="4" r="2.4" fill="#FFFFFF" />
      <circle cx="6.1" cy="4" r="1.9" fill="#010066" />
      <polygon points={starPoints(5, 4, 1.5, 0.6)} fill="#FFCC00" />
    </>
  ),
  TH: (
    <>
      <rect x="0" y="0" width="24" height="2.67" fill="#A51931" />
      <rect x="0" y="2.67" width="24" height="2.67" fill="#FFFFFF" />
      <rect x="0" y="5.34" width="24" height="5.32" fill="#2D2A4A" />
      <rect x="0" y="10.66" width="24" height="2.67" fill="#FFFFFF" />
      <rect x="0" y="13.33" width="24" height="2.67" fill="#A51931" />
    </>
  ),
  ID: (
    <>
      <rect x="0" y="0" width="24" height="8" fill="#CE1126" />
      <rect x="0" y="8" width="24" height="8" fill="#FFFFFF" />
    </>
  ),
  PH: (
    <>
      <rect x="0" y="0" width="24" height="8" fill="#0038A8" />
      <rect x="0" y="8" width="24" height="8" fill="#CE1126" />
      <path d="M0 0 L9.5 8 L0 16 Z" fill="#FFFFFF" />
      <circle cx="3" cy="8" r="1.4" fill="#FCD116" />
    </>
  ),
  TW: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#FE0000" />
      <rect x="0" y="0" width="11" height="8" fill="#000095" />
      <circle cx="5.5" cy="4" r="2.1" fill="#FFFFFF" />
      <circle cx="5.5" cy="4" r="0.9" fill="#FFFFFF" />
    </>
  ),
  BR: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#009B3A" />
      <polygon points="12,3 21,8 12,13 3,8" fill="#FFDF00" />
      <circle cx="12" cy="8" r="2.6" fill="#002776" />
    </>
  ),
  CA: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#FFFFFF" />
      <rect x="0" y="0" width="6" height="16" fill="#D80621" />
      <rect x="18" y="0" width="6" height="16" fill="#D80621" />
      <path
        d="M12 2.4l1.3 2.9 2.6-1.5-.9 3.1 3.2-.4-2.1 2.6 2.6 1.7-3.2.6.7 2.4-2.4-1.2-.4 3.4h-1.6l-.4-3.4-2.4 1.2.7-2.4-3.2-.6 2.6-1.7-2.1-2.6 3.2.4-.9-3.1 2.6 1.5z"
        fill="#D80621"
      />
    </>
  ),
  AU: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#00247D" />
      <g transform="translate(0,0) scale(0.4166)">
        <UnionJack width={24} height={16} />
      </g>
      <circle cx="18" cy="4" r="0.8" fill="#FFFFFF" />
      <circle cx="15" cy="9" r="0.8" fill="#FFFFFF" />
      <circle cx="19" cy="11" r="0.8" fill="#FFFFFF" />
      <circle cx="16.5" cy="13.5" r="0.6" fill="#FFFFFF" />
    </>
  ),
  RU: (
    <>
      <rect x="0" y="0" width="24" height="5.33" fill="#FFFFFF" />
      <rect x="0" y="5.33" width="24" height="5.34" fill="#0039A6" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#D52B1E" />
    </>
  ),
  TR: (
    <>
      <rect x="0" y="0" width="24" height="16" fill="#E30A17" />
      <circle cx="9" cy="8" r="3.4" fill="#FFFFFF" />
      <circle cx="10.4" cy="8" r="2.7" fill="#E30A17" />
      <polygon points={starPoints(16, 8, 1.9, 0.8)} fill="#FFFFFF" />
    </>
  ),
  AE: (
    <>
      <rect x="0" y="0" width="24" height="5.33" fill="#00732F" />
      <rect x="0" y="5.33" width="24" height="5.34" fill="#FFFFFF" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#000000" />
      <rect x="0" y="0" width="5" height="16" fill="#FF0000" />
    </>
  ),
};

/**
 * Tra cứu mã quốc gia từ tên hiển thị (VI hoặc EN) hoặc từ mã 2 chữ cái.
 * Bỏ dấu + viết thường nên "Hoa Kỳ", "hoa ky" đều ra "US".
 */
export const resolveCountryCode = (value) => {
  const raw = value && typeof value === 'object' ? value.vi || value.en || '' : value;
  const key = String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!key) return null;
  if (/^[a-z]{2}$/.test(key) && COUNTRY_FLAGS[key.toUpperCase()]) {
    return key.toUpperCase();
  }
  return null;
};

/** Hiển thị cờ quốc gia. `code` là mã ISO alpha-2 (VN, US, JP...). */
const CountryFlagPreview = ({ code, className = 'w-5 h-3.5' }) => {
  if (!code || !COUNTRY_FLAGS[code]) return null;
  return (
    <span
      className={`inline-flex overflow-hidden rounded-[3px] ring-1 ring-gray-200 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 16" className="h-full w-full" role="presentation">
        {COUNTRY_FLAGS[code]}
      </svg>
    </span>
  );
};

export default CountryFlagPreview;
