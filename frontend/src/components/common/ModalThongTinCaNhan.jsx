import { useState, useEffect } from 'react';
import { User, KeyRound, X } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../contexts/AuthContext';
import { useUi } from '../../contexts/UiContext';

export default function ModalThongTinCaNhan({ open, initialTab = 'ho_so', onClose }) {
  const { user, capNhatUserLocal } = useAuth();
  const { showAlert } = useUi();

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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <h3 className="text-base font-bold text-slate-900">Tài khoản cá nhân</h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chuyển Tab Hồ sơ / Mật khẩu */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-full bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('ho_so')}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              tab === 'ho_so' ? 'bg-[#043947] text-white' : 'text-slate-600'
            }`}
          >
            <User className="h-3.5 w-3.5" /> Thông tin chung
          </button>
          <button
            type="button"
            onClick={() => setTab('mat_khau')}
            className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              tab === 'mat_khau' ? 'bg-[#043947] text-white' : 'text-slate-600'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" /> Đổi mật khẩu
          </button>
        </div>

        {tab === 'ho_so' ? (
          <form onSubmit={xuLyCapNhatHoSo} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email đăng nhập</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Họ và tên hiển thị</label>
              <input
                type="text"
                required
                value={hoTen}
                onChange={(e) => setHoTen(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#043947] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={dangLuu}
                className="rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white hover:bg-[#032c37] disabled:opacity-60"
              >
                {dangLuu ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={xuLyDoiMatKhau} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mật khẩu hiện tại</label>
              <input
                type="password"
                required
                value={pwForm.mat_khau_cu}
                onChange={(e) => setPwForm({ ...pwForm, mat_khau_cu: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#043947] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mật khẩu mới</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwForm.mat_khau_moi}
                onChange={(e) => setPwForm({ ...pwForm, mat_khau_moi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#043947] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Xác nhận mật khẩu mới</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwForm.mat_khau_moi_confirmation}
                onChange={(e) => setPwForm({ ...pwForm, mat_khau_moi_confirmation: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#043947] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={dangLuu}
                className="rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white hover:bg-[#032c37] disabled:opacity-60"
              >
                {dangLuu ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}