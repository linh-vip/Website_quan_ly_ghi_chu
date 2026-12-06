import { useEffect, useState, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, NotebookPen, Tags, ShieldCheck, LifeBuoy } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { troGiupApi } from '../../api/troGiupApi';

const MENU_NGUOI_DUNG = [
  { to: '/', label: 'Thống kê', icon: BarChart3, end: true },
  { to: '/ghi-chu', label: 'Ghi chú', icon: NotebookPen },
  { to: '/danh-muc', label: 'Danh mục', icon: Tags },
];

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const [soChoXuLy, setSoChoXuLy] = useState(0);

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

  const danhSachMenu = isAdmin
    ? [
        { to: '/admin/tai-khoan', label: 'Tài khoản', icon: ShieldCheck },
        { to: '/admin/tro-giup', label: 'Yêu cầu trợ giúp', icon: LifeBuoy, badge: soChoXuLy },
      ]
    : MENU_NGUOI_DUNG;

  return (
    <>
      {/* Bottom Bar Mobile-first */}
      <nav
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs lg:hidden"
      >
        <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
          {danhSachMenu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex min-h-[44px] min-w-[72px] flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                    isActive
                      ? 'bg-[#043947]/10 text-[#043947]'
                      : 'text-slate-500 hover:text-slate-800'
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
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Sidebar cố định bên trái trên Desktop */}
      <aside className="hidden w-56 shrink-0 lg:block">
        <nav
          aria-label="Menu chức năng"
          className="space-y-1 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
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
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
                            : 'bg-rose-100 text-rose-600'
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
