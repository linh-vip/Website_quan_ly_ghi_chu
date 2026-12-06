import { useState, useEffect } from 'react';
import {
  Mail,
  KeyRound,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  X,
  ArrowLeft,
  Send,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useUi } from '../../contexts/UiContext';

export default function ModalQuenMatKhau({ open, defaultEmail = '', onClose, onSuccess }) {
  const { showAlert } = useUi();

  const [buoc, setBuoc] = useState(1); // 1: Nhập email nhận OTP | 2: Nhập OTP & mật khẩu mới
  const [email, setEmail] = useState(defaultEmail);
  const [maXacNhan, setMaXacNhan] = useState('');
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('');

  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [hienXacNhan, setHienXacNhan] = useState(false);
  const [dangXuLy, setDangXuLy] = useState(false);
  const [demNguoc, setDemNguoc] = useState(0);

  // Đồng bộ email từ form đăng nhập và reset trạng thái mỗi khi mở modal
  useEffect(() => {
    if (open) {
      setBuoc(1);
      setEmail(defaultEmail || '');
      setMaXacNhan('');
      setMatKhauMoi('');
      setXacNhanMatKhau('');
      setHienMatKhau(false);
      setHienXacNhan(false);
      setDemNguoc(0);
    }
  }, [open, defaultEmail]);

  // Bộ đếm ngược cho nút gửi lại mã OTP
  useEffect(() => {
    if (!open || demNguoc <= 0) return;
    const timer = setInterval(() => {
      setDemNguoc((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [open, demNguoc]);

  if (!open) return null;

  const xuLyGuiMaOtp = async (e) => {
    if (e) e.preventDefault();
    if (!email.trim()) return;

    setDangXuLy(true);
    try {
      const res = await authApi.quenMatKhau({ email: email.trim() });
      showAlert('success', res.message || 'Mã xác nhận 6 số đã được gửi đến email của bạn.');
      setBuoc(2);
      setDemNguoc(60);
    } catch (err) {
      const msg = err.errors?.email?.[0] || err.message || 'Không thể gửi mã khôi phục.';
      showAlert('error', msg);
    } finally {
      setDangXuLy(false);
    }
  };

  const xuLyDatLaiMatKhau = async (e) => {
    e.preventDefault();
    setDangXuLy(true);
    try {
      const res = await authApi.datLaiMatKhau({
        email: email.trim(),
        ma_xac_thuc: maXacNhan.trim(),
        mat_khau_moi: matKhauMoi,
        mat_khau_moi_confirmation: xacNhanMatKhau,
      });
      showAlert('success', res.message || 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.');
      if (onSuccess) {
        onSuccess(email.trim());
      } else {
        onClose();
      }
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr || 'Đặt lại mật khẩu thất bại.');
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh kéo trang trí trên mobile */}
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />

        {/* Tiêu đề Modal */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#043947]/10 text-[#043947]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Khôi phục mật khẩu</h2>
              <p className="text-xs text-slate-500">
                {buoc === 1
                  ? 'Nhập email tài khoản để nhận mã xác nhận 6 số.'
                  : 'Nhập mã xác nhận từ email và thiết lập mật khẩu mới.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Thanh tiến trình 2 bước */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#043947] text-[11px] font-bold text-white">
              1
            </span>
            <span className="text-xs font-semibold text-slate-800">Nhận mã OTP</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                buoc === 2 ? 'bg-[#043947] text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              2
            </span>
            <span
              className={`text-xs font-semibold ${
                buoc === 2 ? 'text-slate-800' : 'text-slate-400'
              }`}
            >
              Đổi mật khẩu
            </span>
          </div>
        </div>

        {/* BƯỚC 1: NHẬP EMAIL */}
        {buoc === 1 ? (
          <form onSubmit={xuLyGuiMaOtp} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Địa chỉ Email đã đăng ký
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@ghichuplus.vn"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={dangXuLy}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60"
              >
                {dangXuLy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang gửi mã...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Gửi mã xác nhận</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* BƯỚC 2: NHẬP OTP & MẬT KHẨU MỚI */
          <form onSubmit={xuLyDatLaiMatKhau} className="mt-5 space-y-4">
            {/* Hộp thông tin email nhận mã + nút đổi email */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <span className="text-slate-500">Mã đã gửi tới: </span>
                <strong className="block truncate font-semibold text-slate-800">{email}</strong>
              </div>
              <button
                type="button"
                onClick={() => setBuoc(1)}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#043947] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Đổi email</span>
              </button>
            </div>

            {/* Mã xác nhận OTP 6 số */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Mã xác nhận (6 chữ số)
                </label>
                {demNguoc > 0 ? (
                  <span className="text-[11px] text-slate-400">Gửi lại sau {demNguoc}s</span>
                ) : (
                  <button
                    type="button"
                    disabled={dangXuLy}
                    onClick={() => xuLyGuiMaOtp()}
                    className="text-[11px] font-semibold text-[#043947] hover:underline disabled:opacity-50"
                  >
                    Gửi lại mã
                  </button>
                )}
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                value={maXacNhan}
                onChange={(e) => setMaXacNhan(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-center font-mono text-base font-bold tracking-[0.45em] text-slate-900 placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
              />
            </div>

            {/* Mật khẩu mới */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Mật khẩu mới</label>
                <span className="text-[11px] text-slate-400">Tối thiểu 6 ký tự</span>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={hienMatKhau ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={matKhauMoi}
                  onChange={(e) => setMatKhauMoi(e.target.value)}
                  placeholder="Nhập mật khẩu mới"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                />
                <button
                  type="button"
                  onClick={() => setHienMatKhau((prev) => !prev)}
                  aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {hienMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Xác nhận mật khẩu mới */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Xác nhận mật khẩu mới
              </label>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={hienXacNhan ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={xacNhanMatKhau}
                  onChange={(e) => setXacNhanMatKhau(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                />
                <button
                  type="button"
                  onClick={() => setHienXacNhan((prev) => !prev)}
                  aria-label={hienXacNhan ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {hienXacNhan ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={dangXuLy}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60"
              >
                {dangXuLy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Đặt lại mật khẩu</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}