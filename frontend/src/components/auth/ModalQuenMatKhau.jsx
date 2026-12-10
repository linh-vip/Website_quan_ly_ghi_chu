import { useState, useEffect, useRef } from 'react';
import {
  Mail,
  KeyRound,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  X,
  ArrowLeft,
  ArrowRight,
  Send,
  CheckCircle2,
  Check,
  Loader2,
} from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useUi } from '../../contexts/UiContext';
import { useModalBehavior } from '../../hooks/useModalBehavior';

const CAC_BUOC = [
  { so: 1, tieuDe: 'Xác thực Email' },
  { so: 2, tieuDe: 'Nhập mã OTP' },
  { so: 3, tieuDe: 'Mật khẩu mới' },
];

const SO_KY_TU_OTP = 6;

export default function ModalQuenMatKhau({ open, defaultEmail = '', onClose, onSuccess }) {
  const { showAlert } = useUi();
  const otpRefs = useRef([]);
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: open,
    onClose,
    containerRef: modalRef,
  });

  const [buoc, setBuoc] = useState(1); // 1: Email | 2: OTP | 3: Mật khẩu mới
  const [email, setEmail] = useState(defaultEmail);
  const [otpDigits, setOtpDigits] = useState(Array(SO_KY_TU_OTP).fill(''));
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
      setOtpDigits(Array(SO_KY_TU_OTP).fill(''));
      setMatKhauMoi('');
      setXacNhanMatKhau('');
      setHienMatKhau(false);
      setHienXacNhan(false);
      setDemNguoc(0);
    }
  }, [open, defaultEmail]);

  // Bộ đếm ngược 60s cho nút gửi lại mã OTP
  useEffect(() => {
    if (!open || demNguoc <= 0) return;
    const timer = setInterval(() => {
      setDemNguoc((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [open, demNguoc]);

  // Tự động focus vào ô OTP đầu tiên khi chuyển sang Bước 2
  useEffect(() => {
    if (open && buoc === 2) {
      const timer = setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open, buoc]);

  if (!open) return null;

  const maXacNhan = otpDigits.join('');

  const xuLyGuiMaOtp = async (e) => {
    if (e) e.preventDefault();
    if (!email.trim()) return;

    setDangXuLy(true);
    try {
      const res = await authApi.quenMatKhau({ email: email.trim() });
      showAlert('success', res.message || 'Mã xác nhận 6 số đã được gửi đến email của bạn.');
      setOtpDigits(Array(SO_KY_TU_OTP).fill(''));
      setBuoc(2);
      setDemNguoc(60);
    } catch (err) {
      const msg = err.errors?.email?.[0] || err.message || 'Không thể gửi mã khôi phục.';
      showAlert('error', msg);
    } finally {
      setDangXuLy(false);
    }
  };

  const xuLyThayDoiOtp = (viTri, giaTri) => {
    const chuSo = giaTri.replace(/\D/g, '');

    if (!chuSo) {
      const next = [...otpDigits];
      next[viTri] = '';
      setOtpDigits(next);
      return;
    }

    // Hỗ trợ nhập nhanh hoặc autofill nhiều chữ số
    if (chuSo.length > 1) {
      const next = [...otpDigits];
      const mangMoi = chuSo.slice(0, SO_KY_TU_OTP - viTri).split('');
      mangMoi.forEach((kyTu, offset) => {
        next[viTri + offset] = kyTu;
      });
      setOtpDigits(next);
      const viTriTiepTheo = Math.min(viTri + mangMoi.length, SO_KY_TU_OTP - 1);
      otpRefs.current[viTriTiepTheo]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[viTri] = chuSo;
    setOtpDigits(next);
    if (viTri < SO_KY_TU_OTP - 1) {
      otpRefs.current[viTri + 1]?.focus();
    }
  };

  const xuLyPhimOtp = (viTri, e) => {
    if (e.key === 'Backspace') {
      if (otpDigits[viTri]) {
        const next = [...otpDigits];
        next[viTri] = '';
        setOtpDigits(next);
      } else if (viTri > 0) {
        const next = [...otpDigits];
        next[viTri - 1] = '';
        setOtpDigits(next);
        otpRefs.current[viTri - 1]?.focus();
      }
      e.preventDefault();
      return;
    }

    if (e.key === 'ArrowLeft' && viTri > 0) {
      otpRefs.current[viTri - 1]?.focus();
    } else if (e.key === 'ArrowRight' && viTri < SO_KY_TU_OTP - 1) {
      otpRefs.current[viTri + 1]?.focus();
    }
  };

  const xuLyDanOtp = (e) => {
    e.preventDefault();
    const chuSo = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, SO_KY_TU_OTP);
    if (!chuSo) return;

    const next = Array(SO_KY_TU_OTP).fill('');
    chuSo.split('').forEach((kyTu, index) => {
      next[index] = kyTu;
    });
    setOtpDigits(next);

    const focusIdx = Math.min(chuSo.length, SO_KY_TU_OTP - 1);
    otpRefs.current[focusIdx]?.focus();
  };

  const xuLyXacNhanOtp = (e) => {
    e.preventDefault();
    if (maXacNhan.length < SO_KY_TU_OTP) {
      showAlert('error', 'Vui lòng nhập đầy đủ mã xác nhận 6 chữ số.');
      return;
    }
    setBuoc(3);
  };

  const xuLyDatLaiMatKhau = async (e) => {
    e.preventDefault();
    if (matKhauMoi !== xacNhanMatKhau) {
      showAlert('error', 'Mật khẩu xác nhận không khớp.');
      return;
    }

    setDangXuLy(true);
    try {
      const res = await authApi.datLaiMatKhau({
        email: email.trim(),
        ma_xac_thuc: maXacNhan,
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
      if (err.errors?.ma_xac_thuc) {
        setBuoc(2);
      }
    } finally {
      setDangXuLy(false);
    }
  };

  const moTaBuoc =
    buoc === 1
      ? 'Nhập email tài khoản để nhận mã xác nhận 6 số.'
      : buoc === 2
        ? 'Nhập mã xác nhận 6 số đã được gửi tới email của bạn.'
        : 'Thiết lập mật khẩu mới để hoàn tất khôi phục tài khoản.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="shrink-0 border-b border-slate-100 px-5 pb-3.5 pt-3 dark:border-slate-800 sm:px-7 sm:pt-6">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#043947]/10 text-[#043947] dark:bg-teal-500/15 dark:text-teal-300">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Khôi phục mật khẩu
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{moTaBuoc}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 sm:min-h-0 sm:min-w-0 sm:p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Thanh tiến trình 3 bước */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {CAC_BUOC.map((item) => {
              const daXong = item.so < buoc;
              const dangChon = item.so === buoc;
              return (
                <div key={item.so} className="flex items-center gap-1.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition ${
                      daXong
                        ? 'bg-emerald-600 text-white'
                        : dangChon
                          ? 'bg-[#043947] text-white'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                    }`}
                  >
                    {daXong ? <Check className="h-3 w-3 stroke-[3]" /> : item.so}
                  </span>
                  <span
                    className={`truncate text-[11px] font-semibold sm:text-xs ${
                      dangChon || daXong
                        ? 'text-slate-800 dark:text-slate-200'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.tieuDe}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* BƯỚC 1: XÁC THỰC EMAIL */}
        {buoc === 1 && (
          <form onSubmit={xuLyGuiMaOtp} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-7 sm:py-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 sm:min-h-0"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={dangXuLy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0"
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
        )}

        {/* BƯỚC 2: NHẬP MÃ OTP 6 Ô */}
        {buoc === 2 && (
          <form onSubmit={xuLyXacNhanOtp} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800">
                <div className="min-w-0">
                  <span className="text-slate-500 dark:text-slate-400">Mã đã gửi tới: </span>
                  <strong className="block truncate font-semibold text-slate-800 dark:text-slate-100">
                    {email}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setBuoc(1)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 font-semibold text-[#043947] hover:underline dark:text-teal-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Sửa email</span>
                </button>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mã xác nhận (6 chữ số)
                  </label>
                  {demNguoc > 0 ? (
                    <span className="text-[11px] font-medium text-slate-400">
                      Gửi lại sau {demNguoc}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={dangXuLy}
                      onClick={() => xuLyGuiMaOtp()}
                      className="text-[11px] font-semibold text-[#043947] hover:underline disabled:opacity-50 dark:text-teal-300"
                    >
                      Gửi lại mã
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-6 gap-2" onPaste={xuLyDanOtp}>
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      maxLength={1}
                      value={digit}
                      onChange={(e) => xuLyThayDoiOtp(index, e.target.value)}
                      onKeyDown={(e) => xuLyPhimOtp(index, e)}
                      aria-label={`Chữ số OTP thứ ${index + 1}`}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white text-center font-mono text-lg font-bold text-slate-900 transition focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  Bạn có thể dán trực tiếp mã 6 số từ email vào ô nhập.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-7 sm:py-4">
              <button
                type="button"
                onClick={() => setBuoc(1)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 sm:min-h-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Quay lại</span>
              </button>
              <button
                type="submit"
                disabled={maXacNhan.length < SO_KY_TU_OTP || dangXuLy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0"
              >
                <span>Tiếp tục</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* BƯỚC 3: ĐẶT MẬT KHẨU MỚI */}
        {buoc === 3 && (
          <form onSubmit={xuLyDatLaiMatKhau} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800">
                <div className="min-w-0">
                  <span className="text-slate-500 dark:text-slate-400">Tài khoản: </span>
                  <strong className="block truncate font-semibold text-slate-800 dark:text-slate-100">
                    {email}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setBuoc(1)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 font-semibold text-[#043947] hover:underline dark:text-teal-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Sửa email</span>
                </button>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mật khẩu mới
                  </label>
                  <span className="text-[11px] text-slate-400">Tối thiểu 6 ký tự</span>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={hienMatKhau ? 'text' : 'password'}
                    required
                    autoFocus
                    minLength={6}
                    value={matKhauMoi}
                    onChange={(e) => setMatKhauMoi(e.target.value)}
                    placeholder="Nhập mật khẩu mới"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-11 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setHienMatKhau((prev) => !prev)}
                    aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-2 top-1/2 flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-600"
                  >
                    {hienMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-11 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setHienXacNhan((prev) => !prev)}
                    aria-label={hienXacNhan ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
                    className="absolute right-2 top-1/2 flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-600"
                  >
                    {hienXacNhan ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-7 sm:py-4">
              <button
                type="button"
                disabled={dangXuLy}
                onClick={() => setBuoc(2)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 sm:min-h-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Quay lại</span>
              </button>
              <button
                type="submit"
                disabled={dangXuLy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0"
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
