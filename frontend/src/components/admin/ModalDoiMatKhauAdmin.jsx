import { useState, useEffect, useRef } from 'react';
import { KeyRound, X } from 'lucide-react';
import { useModalBehavior } from '../../hooks/useModalBehavior';

export default function ModalDoiMatKhauAdmin({ taiKhoan, onClose, onSubmit }) {
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhan, setXacNhan] = useState('');
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: Boolean(taiKhoan),
    onClose,
    containerRef: modalRef,
  });

  useEffect(() => {
    if (taiKhoan) {
      setMatKhauMoi('');
      setXacNhan('');
    }
  }, [taiKhoan]);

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
      <div ref={modalRef} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:border dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-blue-600 dark:text-teal-300">
            <KeyRound className="h-5 w-5" />
            <h3 className="font-semibold">Đặt lại mật khẩu tài khoản</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Cấp mật khẩu mới cho: <span className="font-semibold text-slate-800 dark:text-slate-100">{taiKhoan.ho_ten}</span>
          </p>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Mật khẩu mới (tối thiểu 6 ký tự)</label>
            <input
              type="password"
              required
              minLength={6}
              value={matKhauMoi}
              onChange={(e) => setMatKhauMoi(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-0 md:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Xác nhận mật khẩu mới</label>
            <input
              type="password"
              required
              minLength={6}
              value={xacNhan}
              onChange={(e) => setXacNhan(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-0 md:text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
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