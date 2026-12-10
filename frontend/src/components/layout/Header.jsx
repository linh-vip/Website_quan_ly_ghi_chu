import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  User,
  KeyRound,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  LifeBuoy,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useUi } from '../../contexts/UiContext';
import { useModalBehavior } from '../../hooks/useModalBehavior';
import ModalThongTinCaNhan from '../common/ModalThongTinCaNhan';

function layChuCaiDau(hoTen = '') {
  const parts = hoTen.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'ND';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function layTieuDeTrang(pathname) {
  if (pathname.startsWith('/ghi-chu-van-ban')) return 'Ghi chú văn bản';
  if (pathname.startsWith('/ghi-chu')) return 'Ghi chú chi tiêu';
  if (pathname.startsWith('/danh-muc')) return 'Danh mục';
  if (pathname.startsWith('/admin/tai-khoan')) return 'Tài khoản';
  if (pathname.startsWith('/admin/tro-giup')) return 'Trợ giúp';
  return 'Thống kê';
}

export default function Header() {
  const { user, isAdmin, dangXuat } = useAuth();
  const { cheDoToi, toggleCheDoToi } = useUi();
  const location = useLocation();
  const navigate = useNavigate();
  const [moDropdown, setMoDropdown] = useState(false);
  const [moDrawerMobile, setMoDrawerMobile] = useState(false);
  const [modalProfile, setModalProfile] = useState({ open: false, tab: 'ho_so' });
  const dropdownRef = useRef(null);
  const drawerRef = useRef(null);

  useModalBehavior({
    isOpen: moDrawerMobile,
    onClose: () => setMoDrawerMobile(false),
    containerRef: drawerRef,
    autoFocus: false,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMoDrawerMobile(false);
  }, [location.pathname]);

  const initials = layChuCaiDau(user?.ho_ten);
  const tieuDeTrang = layTieuDeTrang(location.pathname);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          {/* Góc trái: Logo + Tiêu đề trang gọn trên 1 hàng */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              to={isAdmin ? '/admin/tai-khoan' : '/'}
              className="group inline-flex shrink-0 items-center rounded-xl transition focus:outline-none focus:ring-2 focus:ring-[#043947]/20 dark:bg-white/95 dark:px-2 dark:py-0.5"
            >
              <img
                src="/images/logo.png"
                alt="Logo Hệ thống"
                className="h-8 w-auto object-contain transition-all duration-300 ease-out group-hover:scale-105 group-hover:-rotate-2 group-hover:drop-shadow-sm group-active:scale-95 sm:h-10"
              />
            </Link>
            <span className="h-5 w-px shrink-0 bg-slate-200 dark:bg-slate-700 sm:h-6" />
            <span className="truncate text-sm font-bold text-slate-800 dark:text-slate-100 sm:text-base">
              {tieuDeTrang}
            </span>
          </div>

          {/* Góc phải Desktop (>= 768px): Nút Sáng/Tối + Dropdown tài khoản */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <button
              type="button"
              onClick={toggleCheDoToi}
              aria-label={cheDoToi ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={cheDoToi ? 'Giao diện sáng' : 'Giao diện tối'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-slate-50/80 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {cheDoToi ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMoDropdown((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/70 py-1.5 pl-2 pr-3 text-left transition hover:bg-slate-100/90 focus:outline-none focus:ring-2 focus:ring-[#043947]/15 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#043947] text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  Xin chào,{' '}
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {user?.ho_ten}
                  </strong>{' '}
                  <span className="text-slate-400">({isAdmin ? 'Admin' : 'Thành viên'})</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                    moDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moDropdown && (
                <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-slate-200/90 bg-white py-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {user?.ho_ten}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user?.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-[#043947] dark:bg-slate-800 dark:text-teal-300">
                      {isAdmin ? 'Quản trị viên' : 'Người dùng'}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMoDropdown(false);
                        setModalProfile({ open: true, tab: 'ho_so' });
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Thông tin cá nhân</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMoDropdown(false);
                        setModalProfile({ open: true, tab: 'mat_khau' });
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <KeyRound className="h-4 w-4 text-slate-400" />
                      <span>Đổi mật khẩu</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setMoDropdown(false);
                        dangXuat();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50/80 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Góc phải Mobile (< 768px): Nút Sáng/Tối + Nút mở Drawer gọn */}
          <div className="flex shrink-0 items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={toggleCheDoToi}
              aria-label={cheDoToi ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-amber-300 dark:hover:bg-slate-800"
            >
              {cheDoToi ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => setMoDrawerMobile(true)}
              aria-label="Mở menu tài khoản và tùy chọn"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50/80 px-2.5 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#043947] text-[11px] font-bold text-white">
                {initials}
              </span>
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Drawer trượt mượt trên Mobile (< 768px) */}
      {moDrawerMobile && (
        <div
          onClick={() => setMoDrawerMobile(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[1px] md:hidden"
        >
          <aside
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 max-w-[85vw] flex-col bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#043947] text-xs font-bold text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {user?.ho_ten}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user?.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoDrawerMobile(false)}
                aria-label="Đóng menu"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              <button
                type="button"
                onClick={() => {
                  setMoDrawerMobile(false);
                  setModalProfile({ open: true, tab: 'ho_so' });
                }}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <User className="h-4 w-4 text-slate-400" />
                <span>Thông tin cá nhân</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoDrawerMobile(false);
                  setModalProfile({ open: true, tab: 'mat_khau' });
                }}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <KeyRound className="h-4 w-4 text-slate-400" />
                <span>Đổi mật khẩu</span>
              </button>

              <button
                type="button"
                onClick={toggleCheDoToi}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-3">
                  {cheDoToi ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-slate-400" />
                  )}
                  <span>{cheDoToi ? 'Giao diện sáng' : 'Giao diện tối'}</span>
                </span>
              </button>

              {isAdmin && (
                <div className="mt-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                  <p className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Quản trị
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMoDrawerMobile(false);
                      navigate('/admin/tai-khoan');
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ShieldCheck className="h-4 w-4 text-slate-400" />
                    <span>Quản lý tài khoản</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoDrawerMobile(false);
                      navigate('/admin/tro-giup');
                    }}
                    className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <LifeBuoy className="h-4 w-4 text-slate-400" />
                    <span>Quản lý trợ giúp</span>
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMoDrawerMobile(false);
                  dangXuat();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <ModalThongTinCaNhan
        open={modalProfile.open}
        initialTab={modalProfile.tab}
        onClose={() => setModalProfile({ ...modalProfile, open: false })}
      />
    </>
  );
}
