import { useEffect, useState, useCallback, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  NotebookPen,
  StickyNote,
  Tags,
  ShieldCheck,
  LifeBuoy,
  Plus,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { troGiupApi } from '../../api/troGiupApi';

const MENU_NGUOI_DUNG = [
  { to: '/', label: 'Thống kê', mobileLabel: 'Thống kê', icon: BarChart3, end: true },
  { to: '/ghi-chu', label: 'Ghi chú chi tiêu', mobileLabel: 'Chi tiêu', icon: NotebookPen, end: true },
  { to: '/ghi-chu-van-ban', label: 'Ghi chú văn bản', mobileLabel: 'Văn bản', icon: StickyNote, end: true },
  { to: '/danh-muc', label: 'Danh mục', mobileLabel: 'Danh mục', icon: Tags },
];

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [soChoXuLy, setSoChoXuLy] = useState(0);
  const [moMenuThemNhanh, setMoMenuThemNhanh] = useState(false);
  const popoverRef = useRef(null);

  const taiSoChoXuLy = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await troGiupApi.layDanhSachAdmin({ trang_thai: 'cho_xu_ly', per_page: 5 });
      setSoChoXuLy(res.so_luong_cho_xu_ly ?? 0);
    } catch {
      // Bỏ qua lỗi tải badge
    }
  }, [isAdmin]);

  useEffect(() => {
    taiSoChoXuLy();
    const handleUpdated = () => taiSoChoXuLy();
    window.addEventListener('tro-giup-updated', handleUpdated);
    return () => window.removeEventListener('tro-giup-updated', handleUpdated);
  }, [taiSoChoXuLy]);

  useEffect(() => {
    setMoMenuThemNhanh(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!moMenuThemNhanh) return;
    const xuLyClickNgoai = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setMoMenuThemNhanh(false);
      }
    };
    const xuLyEsc = (e) => {
      if (e.key === 'Escape') setMoMenuThemNhanh(false);
    };
    document.addEventListener('mousedown', xuLyClickNgoai);
    document.addEventListener('keydown', xuLyEsc);
    return () => {
      document.removeEventListener('mousedown', xuLyClickNgoai);
      document.removeEventListener('keydown', xuLyEsc);
    };
  }, [moMenuThemNhanh]);

  const danhSachMenu = isAdmin
    ? [
        { to: '/admin/tai-khoan', label: 'Tài khoản', icon: ShieldCheck },
        { to: '/admin/tro-giup', label: 'Quản lý trợ giúp', icon: LifeBuoy, badge: soChoXuLy },
      ]
    : MENU_NGUOI_DUNG;

  const chonThemKhoanThuChi = () => {
    setMoMenuThemNhanh(false);
    if (location.pathname === '/ghi-chu') {
      window.dispatchEvent(new Event('ghi-chu-them-nhanh'));
      return;
    }
    navigate('/ghi-chu', { state: { themNhanh: Date.now() } });
  };

  const chonThemGhiChuVanBan = () => {
    setMoMenuThemNhanh(false);
    if (location.pathname === '/ghi-chu-van-ban') {
      window.dispatchEvent(new Event('ghi-chu-van-ban-them-nhanh'));
      return;
    }
    navigate('/ghi-chu-van-ban', { state: { themNhanh: Date.now() } });
  };

  return (
    <>
      {/* Bottom Navigation Bar trên Mobile (< 768px) — 5 vị trí cân đối */}
      <nav
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        {isAdmin ? (
          <div className="mx-auto grid h-16 max-w-md grid-cols-2 items-center px-2">
            {danhSachMenu.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition ${
                      isActive
                        ? 'bg-[#043947]/10 text-[#043947] dark:bg-teal-500/15 dark:text-teal-300'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`
                  }
                >
                  <div className="relative">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.badge > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ) : (
          <div className="relative mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1" ref={popoverRef}>
            {/* Popover 2 lựa chọn khi bấm nút + trung tâm */}
            {moMenuThemNhanh && (
              <div className="absolute bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-56 -translate-x-1/2 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={chonThemKhoanThuChi}
                  className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#043947]/10 text-[#043947] dark:bg-teal-500/15 dark:text-teal-300">
                    <NotebookPen className="h-4 w-4" />
                  </span>
                  <span>+ Khoản thu/chi</span>
                </button>
                <button
                  type="button"
                  onClick={chonThemGhiChuVanBan}
                  className="mt-0.5 flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    <StickyNote className="h-4 w-4" />
                  </span>
                  <span>+ Ghi chú văn bản</span>
                </button>
              </div>
            )}

            {[MENU_NGUOI_DUNG[0], MENU_NGUOI_DUNG[1]].map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    `flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold transition ${
                      isActive
                        ? 'text-[#043947] dark:text-teal-300'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.mobileLabel}</span>
                </NavLink>
              );
            })}

            {/* Nút + trung tâm nổi bật */}
            <div className="flex flex-col items-center justify-center">
              <button
                type="button"
                onClick={() => setMoMenuThemNhanh((prev) => !prev)}
                aria-label="Mở menu thêm nhanh"
                aria-expanded={moMenuThemNhanh}
                className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#043947] text-white shadow-lg transition active:scale-95 hover:bg-[#032c37] dark:border-slate-900"
              >
                {moMenuThemNhanh ? (
                  <X className="h-5 w-5 stroke-[2.5]" />
                ) : (
                  <Plus className="h-5 w-5 stroke-[2.5]" />
                )}
              </button>
              <span className="mt-0.5 text-[10px] font-bold text-[#043947] dark:text-teal-300">
                Thêm
              </span>
            </div>

            {[MENU_NGUOI_DUNG[2], MENU_NGUOI_DUNG[3]].map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    `flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold transition ${
                      isActive
                        ? 'text-[#043947] dark:text-teal-300'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.mobileLabel}</span>
                </NavLink>
              );
            })}
          </div>
        )}
      </nav>

      {/* Sidebar cố định bên trái trên Tablet/Desktop (>= 768px) */}
      <aside className="hidden w-52 shrink-0 md:block lg:w-56">
        <nav
          aria-label="Menu chức năng"
          className="space-y-1 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900"
        >
          {danhSachMenu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#043947] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
