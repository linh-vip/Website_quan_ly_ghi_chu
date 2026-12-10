import { useState, useEffect, useRef } from 'react';
import { User, KeyRound, X } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../contexts/AuthContext';
import { useUi } from '../../contexts/UiContext';
import { useModalBehavior } from '../../hooks/useModalBehavior';

export default function ModalThongTinCaNhan({ open, initialTab = 'ho_so', onClose }) {
  const { user, capNhatUserLocal } = useAuth();
  const { showAlert } = useUi();
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: open,
    onClose,
    containerRef: modalRef,
  });

  const [tab, setTab] = useState(initialTab);
  const [hoTen, setHoTen] = useState(user?.ho_ten || '');
  const [pwForm, setPwForm] = useState({
    mat_khau_cu: '',
    mat_khau_moi: '',
    mat_khau_moi_confirmation: '',
  });
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setHoTen(user?.ho_ten || '');
      setPwForm({ mat_khau_cu: '', mat_khau_moi: '', mat_khau_moi_confirmation: '' });
    }
  }, [open, initialTab, user]);

  if (!open) return null;

  const xuLyCapNhatHoSo = async (e) => {
    e.preventDefault();
    setDangLuu(true);
    try {
      const res = await authApi.capNhatHoSo({ ho_ten: hoTen });
      capNhatUserLocal(res.data);
      showAlert('success', res.message);
      onClose();
    } catch (err) {
      showAlert('error', err.errors?.ho_ten?.[0] || err.message);
    } finally {
      setDangLuu(false);
    }
  };

  const xuLyDoiMatKhau = async (e) => {
    e.preventDefault();
    setDangLuu(true);
    try {
      const res = await authApi.doiMatKhau(pwForm);
      showAlert('success', res.message);
      onClose();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr);
    } finally {
      setDangLuu(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl"
      >
        {/* Sticky Header */}
        <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-2.5 dark:border-slate-800 sm:px-6 sm:pt-5">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Tài khoản cá nhân
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 sm:min-h-0 sm:min-w-0 sm:p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Chuyển Tab Hồ sơ / Mật khẩu */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-full bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('ho_so')}
              className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition ${
                tab === 'ho_so'
                  ? 'bg-[#043947] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <User className="h-3.5 w-3.5" /> Thông tin chung
            </button>
            <button
              type="button"
              onClick={() => setTab('mat_khau')}
              className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition ${
                tab === 'mat_khau'
                  ? 'bg-[#043947] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" /> Đổi mật khẩu
            </button>
          </div>
        </div>

        <form
          onSubmit={tab === 'ho_so' ? xuLyCapNhatHoSo : xuLyDoiMatKhau}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
            {tab === 'ho_so' ? (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email đăng nhập
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 md:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Họ và tên hiển thị
                  </label>
                  <input
                    type="text"
                    required
                    value={hoTen}
                    onChange={(e) => setHoTen(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-800 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mật khẩu hiện tại
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.mat_khau_cu}
                    onChange={(e) => setPwForm({ ...pwForm, mat_khau_cu: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-800 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.mat_khau_moi}
                    onChange={(e) => setPwForm({ ...pwForm, mat_khau_moi: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-800 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.mat_khau_moi_confirmation}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, mat_khau_moi_confirmation: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-800 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                </div>
              </>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:min-h-0"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={dangLuu}
              className="min-h-[44px] rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0"
            >
              {dangLuu ? 'Đang lưu...' : tab === 'ho_so' ? 'Lưu thay đổi' : 'Cập nhật mật khẩu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
