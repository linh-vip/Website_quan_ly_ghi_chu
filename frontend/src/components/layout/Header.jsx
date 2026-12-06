import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, User, KeyRound, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ModalThongTinCaNhan from '../common/ModalThongTinCaNhan';

function layChuCaiDau(hoTen = '') {
  const parts = hoTen.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'ND';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Header() {
  const { user, isAdmin, dangXuat } = useAuth();
  const [moDropdown, setMoDropdown] = useState(false);
  const [modalProfile, setModalProfile] = useState({ open: false, tab: 'ho_so' });
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = layChuCaiDau(user?.ho_ten);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Góc trái: Logo ảnh + Vạch ngăn cách */}
          <div className="flex items-center gap-3">
            <Link
              to={isAdmin ? '/admin/tai-khoan' : '/'}
              className="group inline-flex items-center rounded-lg focus:outline-none focus:ring-2 focus:ring-[#043947]/20"
            >
              <img
                src="/images/logo.png"
                alt="Logo Hệ thống"
                className="h-10 sm:h-11 w-auto object-contain transition-all duration-300 ease-out group-hover:scale-105 group-hover:-rotate-2 group-hover:drop-shadow-sm group-active:scale-95"
              />
            </Link>
            <span className="hidden sm:block h-6 w-px bg-slate-200" />
          </div>

          {/* Góc phải: Cụm Thông tin cá nhân + Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMoDropdown((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/70 py-1.5 pl-2 pr-3 text-left transition hover:bg-slate-100/90 focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#043947] text-xs font-bold text-white">
                {initials}
              </span>
              <span className="hidden sm:inline text-xs text-slate-600">
                Xin chào, <strong className="font-semibold text-slate-900">{user?.ho_ten}</strong>{' '}
                <span className="text-slate-400">({isAdmin ? 'Admin' : 'Thành viên'})</span>
              </span>
              <span className="inline sm:hidden max-w-[110px] truncate text-xs font-semibold text-slate-800">
                {user?.ho_ten}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-150 ${
                  moDropdown ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Menu Dropdown */}
            {moDropdown && (
              <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-slate-200/90 bg-white py-2 shadow-xl">
                <div className="border-b border-slate-100 px-4 py-2.5">
                  <p className="truncate text-sm font-semibold text-slate-900">{user?.ho_ten}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  <span className="mt-1.5 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-[#043947]">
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
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <KeyRound className="h-4 w-4 text-slate-400" />
                    <span>Đổi mật khẩu</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMoDropdown(false);
                      dangXuat();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50/80"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <ModalThongTinCaNhan
        open={modalProfile.open}
        initialTab={modalProfile.tab}
        onClose={() => setModalProfile({ ...modalProfile, open: false })}
      />
    </>
  );
}