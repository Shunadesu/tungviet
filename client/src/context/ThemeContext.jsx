import { createContext, useContext, useEffect, useMemo } from 'react';
import { useSiteConfig } from './SiteConfigContext';
import { buildThemeCSSVars, hexToRgbChannels } from '../utils/themeScale';

/**
 * ThemeProvider - áp dụng bảng màu + font do admin cấu hình lên toàn trang.
 *
 * Cách hoạt động:
 *  - Đọc `appearance` từ SiteConfigContext (API /public/site-config).
 *  - Sinh thang màu 50-950 từ màu gốc rồi set dưới dạng CSS variables
 *    (`--primary-700: "20 82 55"`) trên <html>. Tailwind đọc các biến này.
 *  - Nạp Google Fonts động cho font đang chọn, fallback về Inter.
 *  - Không có cấu hình thì dùng theme mặc định #145237 + Inter.
 */

const DEFAULT_THEME = {
  primary: '#145237',
  accent: '#E07A1F',
};

export const FONT_STACKS = {
  inter: "'Inter', system-ui, -apple-system, sans-serif",
  beVietnamPro: "'Be Vietnam Pro', 'Inter', system-ui, sans-serif",
  manrope: "'Manrope', 'Inter', system-ui, sans-serif",
  plusJakartaSans: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  poppins: "'Poppins', 'Inter', system-ui, sans-serif",
};

const GOOGLE_FONTS_QUERY = {
  inter: 'Inter:wght@300;400;500;600;700',
  beVietnamPro: 'Be+Vietnam+Pro:wght@300;400;500;600;700',
  manrope: 'Manrope:wght@300;400;500;600;700',
  plusJakartaSans: 'Plus+Jakarta+Sans:wght@300;400;500;600;700',
  poppins: 'Poppins:wght@300;400;500;600;700',
};

const FONT_LINK_ID = 'theme-font-link';

const ensureFontLoaded = (fontKey) => {
  if (typeof document === 'undefined') return;
  const query = GOOGLE_FONTS_QUERY[fontKey] || GOOGLE_FONTS_QUERY.inter;
  const href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
  let link = document.getElementById(FONT_LINK_ID);
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
};

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  fontFamily: 'inter',
  fontStack: FONT_STACKS.inter,
});

export const ThemeProvider = ({ children }) => {
  const { appearance } = useSiteConfig();

  const theme = useMemo(() => {
    const themes = Array.isArray(appearance?.themes) ? appearance.themes : [];
    const active =
      themes.find((t) => t.id === appearance?.activeThemeId) || themes[0];
    if (!active) return DEFAULT_THEME;
    return {
      primary: active.primary || DEFAULT_THEME.primary,
      accent: active.accent || DEFAULT_THEME.accent,
    };
  }, [appearance]);

  const fontFamily = appearance?.fontFamily && FONT_STACKS[appearance.fontFamily]
    ? appearance.fontFamily
    : 'inter';
  const fontStack = FONT_STACKS[fontFamily];

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const { vars } = buildThemeCSSVars(theme);
    for (const [name, value] of Object.entries(vars)) {
      root.style.setProperty(name, value);
    }
    root.style.setProperty('--font-sans', fontStack);
    root.style.setProperty('--theme-primary', hexToRgbChannels(theme.primary));

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.primary);

    ensureFontLoaded(fontFamily);
  }, [theme, fontFamily, fontStack]);

  const value = useMemo(
    () => ({ theme, fontFamily, fontStack }),
    [theme, fontFamily, fontStack]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeProvider;
