import { useState } from 'react';
import { FiLogOut, FiUser } from 'react-icons/fi';
import { GiPlantRoots } from 'react-icons/gi';
import { useSiteConfig } from '../context/SiteConfigContext';

/**
 * Header công khai của app báo giá.
 * - Chưa đăng nhập: chỉ hiện logo (form đăng nhập mở khi người dùng bắt đầu sửa).
 * - Đã đăng nhập: hiện tên + nút "Đăng xuất".
 *
 * Logo lấy từ Admin (Cài đặt → Giao diện → Logo) qua endpoint public
 * `/public/site-config` — cùng nguồn với header của app client.
 */
const Header = ({ user, onLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { logoUrl, loading: configLoading } = useSiteConfig();

  const clientUrl = import.meta.env.VITE_CLIENT_URL || 'https://tungviet.fun';

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo — ảnh upload từ Admin, fallback về icon mặc định */}
          {logoUrl ? (
            <a
              href={clientUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0"
              title="Tung Viet"
            >
              <img
                src={logoUrl}
                alt="Tung Viet"
                className="h-12 w-auto max-w-[220px] object-contain"
              />
            </a>
          ) : configLoading ? (
            <span
              className="block h-9 w-24 rounded-md bg-gray-200/60 animate-pulse flex-shrink-0"
              aria-hidden="true"
            />
          ) : (
            <span className="p-2 rounded-lg bg-primary-50 text-primary flex-shrink-0">
              <GiPlantRoots size={20} />
            </span>
          )}
        </div>

        {user && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary-50 transition-colors"
              >
                <span className="p-1 rounded-full bg-primary-50 text-primary">
                  <FiUser size={14} />
                </span>
                <span className="text-xs font-medium text-gray-700 max-w-[160px] truncate">
                  {user.name || user.email}
                </span>
              </button>

              {menuOpen && (
                <>
                  {/* Lớp nền mờ để bấm ra ngoài thì đóng menu */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 z-20 w-56 card p-2 shadow-lg">
                    <p className="text-[11px] text-gray-500 px-2 py-1 truncate">{user.email}</p>
                    <p className="text-[10px] text-gray-400 px-2 pb-1 uppercase">{user.role}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <FiLogOut size={13} /> Đăng xuất
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
