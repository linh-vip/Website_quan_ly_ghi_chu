import { useState, useEffect } from 'react';
import { UserCog, X, Loader2 } from 'lucide-react';

export default function ModalSuaTaiKhoan({ taiKhoan, onClose, onSubmit }) {
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [vaiTro, setVaiTro] = useState('nguoi_dung');
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    if (taiKhoan) {
      setHoTen(taiKhoan.ho_ten || '');
      setEmail(taiKhoan.email || '');
      setVaiTro(taiKhoan.vai_tro || 'nguoi_dung');
      setDangLuu(false);
    }
  }, [taiKhoan]);

  if (!taiKhoan) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDangLuu(true);
    try {
      await onSubmit(taiKhoan.id, {
        ho_ten: hoTen.trim(),
        email: email.trim(),
        vai_tro: vaiTro,
      });
    } finally {
      setDangLuu(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5 text-[#043947]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#043947]/10">
              <UserCog className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Cập nhật thông tin tài khoản</h3>
              <p className="text-xs text-slate-500">{taiKhoan.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={dangLuu}
            aria-label="Đóng"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Họ và tên <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={hoTen}
              onChange={(e) => setHoTen(e.target.value)}
              placeholder="Nhập họ và tên"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Địa chỉ Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              maxLength={150}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@domain.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Vai trò tài khoản
            </label>
            <select
              value={vaiTro}
              onChange={(e) => setVaiTro(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
            >
              <option value="nguoi_dung">Người dùng</option>
              <option value="quan_tri_vien">Quản trị viên</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={dangLuu}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={dangLuu}
              className="inline-flex items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:text-sm"
            >
              {dangLuu && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Lưu thay đổi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
