import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome,
  FiPackage,
  FiGrid,
  FiShoppingBag,
  FiMenu,
  FiChevronDown,
  FiChevronRight,
  FiMapPin,
  FiAward,
  FiMessageSquare,
  FiDownload,
  FiFileText,
  FiActivity,
  FiLayout,
  FiPhone,
  FiSliders,
  FiVideo,
  FiBookOpen,
  FiUserCheck,
  FiMail,
  FiFolder,
  FiLayers,
  FiList,
  FiGlobe,
  FiBriefcase,
  FiInbox,
  FiDroplet,
  FiImage,
} from 'react-icons/fi';
import { GiPlantRoots } from 'react-icons/gi';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAdminStore } from '../store/adminStore';

// ── Menu configs ─────────────────────────────────────────────────────────────

const productsMenu = {
  type: 'group',
  key: 'products',
  label: 'Sản phẩm',
  icon: <FiPackage size={18} />,
  defaultPath: '/main-trees',
  isActive: (pathname) =>
    pathname.startsWith('/main-trees') ||
    pathname.startsWith('/products') ||
    pathname.startsWith('/categories'),
  children: [
    {
      type: 'linkable-group',
      key: 'main-trees',
      label: 'Cây ngành sản phẩm',
      path: '/main-trees',
      icon: <FiLayers size={14} />,
      children: [
        {
          type: 'linkable-group',
          key: 'categories',
          label: 'Danh mục sản phẩm',
          path: '/categories',
          icon: <FiGrid size={14} />,
          children: [
            {
              type: 'item',
              key: 'products',
              label: 'Danh sách sản phẩm',
              path: '/products',
              icon: <FiPackage size={14} />,
            },
          ],
        },
      ],
    },
    {
      type: 'item',
      key: 'products-columns',
      label: 'Cột thuộc tính sản phẩm',
      path: '/products/columns',
      icon: <FiSliders size={14} />,
    },
  ],
};

const marketsMenu = {
  type: 'group',
  key: 'markets',
  label: 'Thị trường',
  icon: <FiGlobe size={18} />,
  defaultPath: '/market-trees',
  isActive: (pathname) => pathname.startsWith('/market-trees'),
  children: [
    {
      type: 'item',
      key: 'market-trees',
      label: 'Cây ngành thị trường',
      path: '/market-trees',
      icon: <FiList size={14} />,
    },
  ],
};

const postsMenu = {
  type: 'group',
  key: 'posts',
  label: 'Tin tức',
  icon: <FiFileText size={18} />,
  defaultPath: '/posts',
  isActive: (pathname) =>
    pathname.startsWith('/posts') || pathname.startsWith('/post-categories'),
  children: [
    { type: 'item', key: 'post-categories', label: 'Danh mục tin tức', path: '/post-categories', icon: <FiFolder size={14} /> },
    { type: 'item', key: 'posts', label: 'Bài viết', path: '/posts', icon: <FiFileText size={14} /> },
  ],
};

const careersMenu = {
  type: 'group',
  key: 'careers',
  label: 'Tuyển dụng',
  icon: <FiBriefcase size={18} />,
  defaultPath: '/career-jobs',
  isActive: (pathname) =>
    pathname.startsWith('/career-jobs') ||
    pathname.startsWith('/career-applications'),
  children: [
    { type: 'item', key: 'career-jobs', label: 'Tin tuyển dụng', path: '/career-jobs', icon: <FiBriefcase size={14} /> },
    { type: 'item', key: 'career-applications', label: 'Hồ sơ ứng tuyển', path: '/career-applications', icon: <FiInbox size={14} /> },
  ],
};

const interfaceMenu = {
  type: 'group',
  key: 'interface',
  label: 'Quản lý giao diện',
  icon: <FiLayout size={18} />,
  defaultPath: '/settings/appearance',
  isActive: (pathname) =>
    pathname.startsWith('/settings/appearance') ||
    pathname.startsWith('/members') ||
    pathname.startsWith('/leadership') ||
    pathname.startsWith('/quote-section') ||
    pathname.startsWith('/partners') ||
    pathname.startsWith('/global-partners') ||
    pathname.startsWith('/widely-used') ||
    pathname.startsWith('/why-choose'),
  children: [
    {
      type: 'group',
      key: 'brand',
      label: 'Thương hiệu & Header',
      children: [
        { type: 'item', key: 'brand-seo', label: 'Thương hiệu & SEO', path: '/settings/appearance/seo', icon: <FiAward size={14} /> },
        { type: 'item', key: 'theme', label: 'Theme & Font', path: '/settings/appearance/theme', icon: <FiDroplet size={14} /> },
        { type: 'item', key: 'floating', label: 'Thanh liên hệ', path: '/settings/appearance/floating-contacts', icon: <FiPhone size={14} /> },
      ],
    },
    {
      type: 'group',
      key: 'home',
      label: 'Trang chủ',
      children: [
        { type: 'item', key: 'hero', label: 'Hero slider', path: '/settings/appearance/hero', icon: <FiSliders size={14} /> },
        { type: 'item', key: 'our-strengths', label: 'Our Strengths', path: '/settings/appearance/home-content', icon: <FiVideo size={14} /> },
        { type: 'item', key: 'global-partners', label: 'Đối tác toàn cầu', path: '/global-partners', icon: <FiGlobe size={14} /> },
        { type: 'item', key: 'widely-used', label: 'Widely used in', path: '/widely-used', icon: <FiGrid size={14} /> },
        { type: 'item', key: 'why-choose', label: 'Why choose Tung Viet', path: '/why-choose', icon: <FiGrid size={14} /> },
        { type: 'item', key: 'partners', label: 'Logo đối tác / khách hàng', path: '/partners', icon: <FiFileText size={14} /> },
        { type: 'item', key: 'quote', label: 'Báo giá (hiển thị)', path: '/quote-section', icon: <FiMessageSquare size={14} /> },
        { type: 'item', key: 'tds-downloads', label: 'Lượt tải TDS', path: '/tds-downloads', icon: <FiDownload size={14} /> },
      ],
    },
    {
      type: 'group',
      key: 'products-page',
      label: 'Trang sản phẩm',
      children: [
        { type: 'item', key: 'products-hero', label: 'Ảnh hero sản phẩm', path: '/settings/appearance/products-hero', icon: <FiImage size={14} /> },
      ],
    },
    {
      type: 'group',
      key: 'about-page',
      label: 'Trang giới thiệu',
      children: [
        { type: 'item', key: 'about', label: 'Nội dung giới thiệu', path: '/settings/appearance/about', icon: <FiBookOpen size={14} /> },
        { type: 'item', key: 'members', label: 'Ban lãnh đạo', path: '/members', icon: <FiUserCheck size={14} /> },
        { type: 'item', key: 'leadership', label: 'Leadership', path: '/leadership', icon: <FiAward size={14} /> },
      ],
    },
    {
      type: 'group',
      key: 'footer',
      label: 'Liên hệ & Footer',
      children: [
        { type: 'item', key: 'footer', label: 'Liên hệ & Footer', path: '/settings/appearance/footer', icon: <FiMail size={14} /> },
      ],
    },
  ],
};

const standaloneItems = [
  { path: '/locations', icon: <FiMapPin size={18} />, label: 'Địa điểm' },
  { path: '/orders', icon: <FiShoppingBag size={18} />, label: 'Đơn hàng' },
  { path: '/analytics', icon: <FiActivity size={18} />, label: 'Thống kê truy cập' },
];

// Match path với pathname. Cho phép:
//  - exact match
//  - path + "/" + "new" (các trang tạo mới)
//  - path + "/" + ObjectId hex 24 ký tự (vd /products/6500.../edit)
// Tránh match các top-level route riêng như /products/columns (vì columns không phải id/new).
const isItemActive = (pathname, path) => {
  if (!path) return false;
  if (pathname === path) return true;
  if (!pathname.startsWith(path + '/')) return false;
  const rest = pathname.slice(path.length); // include leading "/"
  if (rest === '/new') return true;
  // /:id hoặc /:id/edit (ObjectId hex 24 ký tự)
  return /^\/([a-f0-9]{24})(?:\/edit)?\/?$/i.test(rest);
};

const findActiveGroupKey = (node, pathname) => {
  if (node.type === 'item') return null;
  if (!node.children) return null;
  for (const child of node.children) {
    if (child.type === 'item') {
      if (isItemActive(pathname, child.path)) return node.key;
    } else if (findActiveGroupKey(child, pathname)) {
      return node.key;
    }
  }
  return null;
};

// ── Nav node renderers ──────────────────────────────────────────────────────
// Định nghĩa ở phạm vi module (không nằm trong Sidebar): nếu khai báo bên trong
// component, mỗi lần re-render React sẽ thấy một "component type" mới và
// unmount/remount toàn bộ menu, khiến AnimatePresence chạy lại animation và
// thanh nav bị nhảy về đầu mỗi khi click.

const NavNode = ({ node, depth = 1, pathname, openKeys, toggleKey }) => {
  if (node.type === 'item') {
    const active = isItemActive(pathname, node.path);
    return (
      <Link
        to={node.path}
        className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${
          active
            ? 'bg-primary-50 text-primary font-medium'
            : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
        }`}
      >
        {node.icon}
        <span className="truncate">{node.label}</span>
      </Link>
    );
  }

  const open = openKeys.includes(node.key);
  const childActiveKey = findActiveGroupKey(node, pathname);
  const isLinkableGroup = node.type === 'linkable-group';
  const isSelfActive = isLinkableGroup && isItemActive(pathname, node.path);

  return (
    <div>
      {isLinkableGroup ? (
        <div className="flex items-center gap-0.5">
          <Link
            to={node.path}
            className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${
              isSelfActive
                ? 'bg-primary-50 text-primary font-medium'
                : childActiveKey
                ? 'text-primary font-medium'
                : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
            }`}
          >
            {node.icon}
            <span className="truncate">{node.label}</span>
          </Link>
          <button
            type="button"
            onClick={() => toggleKey(node.key)}
            className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${
              isSelfActive || childActiveKey ? 'text-primary' : 'text-gray-400'
            }`}
            title={open ? 'Thu gọn' : 'Mở rộng'}
          >
            <motion.span
              animate={{ rotate: open ? 90 : 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center"
            >
              <FiChevronRight size={12} />
            </motion.span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => toggleKey(node.key)}
          className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs transition-colors ${
            childActiveKey
              ? 'text-primary font-medium'
              : 'text-gray-600 hover:text-primary'
          }`}
        >
          <motion.span
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.15 }}
            className="flex-shrink-0"
          >
            <FiChevronRight size={12} />
          </motion.span>
          <span className="flex-1 text-left truncate">{node.label}</span>
        </button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            <div className="ml-3 mt-0.5 space-y-0.5 border-l border-gray-100 pl-2">
              {node.children.map((child) => (
                <NavNode
                  key={child.key}
                  node={child}
                  depth={depth + 1}
                  pathname={pathname}
                  openKeys={openKeys}
                  toggleKey={toggleKey}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TopLevelMenu = ({ menu, pathname, collapsed, openKeys, toggleKey }) => {
  const isTopActive = pathname === menu.defaultPath;
  const open = openKeys.includes(menu.key);

  if (collapsed) {
    return (
      <Link
        to={menu.defaultPath}
        className={`flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-colors ${
          isTopActive
            ? 'bg-primary text-white'
            : 'text-gray-600 hover:bg-primary-50 hover:text-primary'
        }`}
        title={menu.label}
      >
        {menu.icon}
      </Link>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => toggleKey(menu.key)}
        className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-colors ${
          isTopActive
            ? 'bg-primary text-white'
            : 'text-gray-600 hover:bg-primary-50 hover:text-primary'
        }`}
      >
        {menu.icon}
        <span className="flex-1 text-left">{menu.label}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <FiChevronDown size={14} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-4 mt-1 space-y-1 border-l border-gray-200 pl-2">
              {menu.children.map((child) => (
                <NavNode
                  key={child.key}
                  node={child}
                  depth={1}
                  pathname={pathname}
                  openKeys={openKeys}
                  toggleKey={toggleKey}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── Sidebar ──────────────────────────────────────────────────────────────────

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  // Persisted via zustand + persist middleware
  const collapsed = useAdminStore((s) => s.ui.collapsed);
  const openKeys = useAdminStore((s) => s.ui.openKeys);
  const setCollapsed = useAdminStore((s) => s.ui.setCollapsed);
  const toggleOpenKey = useAdminStore((s) => s.ui.toggleOpenKey);
  const setOpenKeys = useAdminStore((s) => s.ui.setOpenKeys);

  // First-mount: seed openKeys with currently active groups if empty
  // (so the menu opens correctly on a hard reload even before any
  // user interaction has happened).
  useEffect(() => {
    if (openKeys.length === 0) {
      const activeKeys = [productsMenu, marketsMenu, postsMenu, careersMenu, interfaceMenu]
        .map((m) => findActiveGroupKey(m, location.pathname))
        .filter(Boolean);
      activeKeys.push('main-trees', 'categories');
      setOpenKeys([...new Set(activeKeys)]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleKey = (key) => toggleOpenKey(key);

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className={`bg-white border-r min-h-screen sticky top-0 h-screen ${collapsed ? 'w-16' : 'w-56'} transition-all duration-300 flex flex-col flex-shrink-0`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2">
            <GiPlantRoots size={24} className="text-primary" />
            <span className="font-semibold text-primary text-sm">Admin</span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <FiMenu size={18} className="text-gray-500" />
        </button>
      </div>

      {/* User */}
      {!collapsed && user && (
        <div className="p-3 border-b flex-shrink-0">
          <p className="text-xs font-medium truncate">{user.name}</p>
          <p className="text-xs text-gray-500 truncate">{user.email}</p>
        </div>
      )}

      {/* Nav */}
      <nav className="p-2 space-y-1 flex-1 overflow-y-auto">
        {/* Dashboard */}
        <Link
          to="/"
          className={`flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-colors ${
            location.pathname === '/'
              ? 'bg-primary text-white'
              : 'text-gray-600 hover:bg-primary-50 hover:text-primary'
          }`}
        >
          <FiHome size={18} />
          {!collapsed && <span>Dashboard</span>}
        </Link>

        {/* Top-level dropdowns */}
        {[productsMenu, marketsMenu, postsMenu, careersMenu, interfaceMenu].map((menu) => (
          <TopLevelMenu
            key={menu.key}
            menu={menu}
            pathname={location.pathname}
            collapsed={collapsed}
            openKeys={openKeys}
            toggleKey={toggleKey}
          />
        ))}

        {/* Standalone items */}
        {standaloneItems.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-primary-50 hover:text-primary'
              }`}
              title={collapsed ? item.label : undefined}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      {!collapsed && user && (
        <div className="p-2 border-t flex-shrink-0">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <FiAward size={18} />
            <span>Đăng xuất</span>
          </button>
        </div>
      )}
    </motion.aside>
  );
};

export default Sidebar;
