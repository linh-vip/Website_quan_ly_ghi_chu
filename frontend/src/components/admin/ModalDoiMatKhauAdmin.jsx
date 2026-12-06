import { useState } from 'react';
import { KeyRound, X } from 'lucide-react';

export default function ModalDoiMatKhauAdmin({ taiKhoan, onClose, onSubmit }) {
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhan, setXacNhan] = useState('');

  if (!taiKhoan) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(taiKhoan.id, {
      mat_khau_moi: matKhauMoi,
      mat_khau_moi_confirmation: xacNhan,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2 text-blue-600">
            <KeyRound className="h-5 w-5" />
            <h3 className="font-semibold">Đặt lại mật khẩu tài khoản</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <p className="text-sm text-slate-600">
            Cấp mật khẩu mới cho: <span className="font-semibold text-slate-800">{taiKhoan.ho_ten}</span>
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu mới (tối thiểu 6 ký tự)</label>
            <input
              type="password"
              required
              minLength={6}
              value={matKhauMoi}
              onChange={(e) => setMatKhauMoi(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Xác nhận mật khẩu mới</label>
            <input
              type="password"
              required
              minLength={6}
              value={xacNhan}
              onChange={(e) => setXacNhan(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
              Hủy
            </button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Lưu mật khẩu mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}