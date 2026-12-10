import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, LifeBuoy } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuth } from '../contexts/AuthContext';
import { useUi } from '../contexts/UiContext';
import AuthLayout from '../components/auth/AuthLayout';
import ModalQuenMatKhau from '../components/auth/ModalQuenMatKhau';

export default function DangNhapPage() {
  const [form, setForm] = useState({
    email: '',
    mat_khau: '',
    ghi_nho: false,
  });
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [moQuenMatKhau, setMoQuenMatKhau] = useState(false);
  const [loiDangNhap, setLoiDangNhap] = useState(null);

  const { luuPhienDangNhap } = useAuth();
  const { showLoader, hideLoader, showAlert } = useUi();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const taoDichTroGiup = (loi = loiDangNhap) => {
    const email = (loi?.email || form.email || '').trim();
    const params = new URLSearchParams();
    if (email) params.set('email', email);
    if (loi?.biKhoa) {
      params.set('van_de', 'tai_khoan_bi_khoa');
    } else if (loi) {
      params.set('van_de', 'loi_dang_nhap');
    }
    const qs = params.toString();
    return qs ? `/tro-giup?${qs}` : '/tro-giup';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoiDangNhap(null);
    showLoader();
    try {
      const res = await authApi.dangNhap(form);
      luuPhienDangNhap(res.data.nguoi_dung, res.data.token, form.ghi_nho);
      showAlert('success', res.message);

      const redirectTo = searchParams.get('redirect');
      const laRedirectHopLe =
        redirectTo &&
        redirectTo.startsWith('/') &&
        !redirectTo.startsWith('//') &&
        !redirectTo.startsWith('/dang-nhap');

      navigate(
        laRedirectHopLe
          ? redirectTo
          : res.data.nguoi_dung.vai_tro === 'quan_tri_vien'
            ? '/admin/tai-khoan'
            : '/',
        { replace: true }
      );
    } catch (err) {
      const msg = err.errors?.email?.[0] || err.message || 'Đăng nhập thất bại.';
      setLoiDangNhap({
        message: msg,
        biKhoa: /khóa/i.test(msg),
        email: form.email.trim(),
      });
      showAlert('error', msg);
    } finally {
      hideLoader();
    }
  };

  const stateTroGiup = {
    email: (loiDangNhap?.email || form.email || '').trim(),
    goiYVanDe: loiDangNhap?.biKhoa ? 'tai_khoan_bi_khoa' : loiDangNhap ? 'loi_dang_nhap' : undefined,
  };

  return (
    <>
      <AuthLayout
        title="Đăng nhập"
        description="Chào mừng bạn trở lại với không gian quản lý chi tiêu của mình."
        footer={
          <div className="space-y-3">
            <p>
              Chưa có tài khoản?{' '}
              <Link to="/dang-ky" className="font-bold text-brand hover:underline">
                Đăng ký ngay
              </Link>
            </p>
            <p>
              <Link
                to={taoDichTroGiup()}
                state={stateTroGiup}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-brand"
              >
                <LifeBuoy className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                <span>Cần trợ giúp?</span>
              </Link>
            </p>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* Địa chỉ Email */}
          <div>
            <label htmlFor="email" className="auth-label">
              Địa chỉ Email
            </label>
            <div className="relative">
              <Mail className="auth-input-icon" aria-hidden="true" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="ban@ghichuplus.vn"
                className="auth-input"
              />
            </div>
          </div>

          {/* Mật khẩu */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="mat_khau" className="block text-xs font-semibold text-slate-700">
                Mật khẩu
              </label>
              <button type="button" onClick={() => setMoQuenMatKhau(true)} className="auth-link">
                Quên mật khẩu?
              </button>
            </div>
            <div className="relative">
              <Lock className="auth-input-icon" aria-hidden="true" />
              <input
                id="mat_khau"
                name="mat_khau"
                type={hienMatKhau ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={form.mat_khau}
                onChange={(e) => setForm({ ...form, mat_khau: e.target.value })}
                placeholder="Nhập mật khẩu"
                className="auth-input pr-11"
              />
              <button
                type="button"
                onClick={() => setHienMatKhau((prev) => !prev)}
                aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="auth-icon-btn"
              >
                {hienMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Ghi nhớ đăng nhập */}
          <label
            htmlFor="ghi_nho"
            className="inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-slate-600"
          >
            <input
              id="ghi_nho"
              type="checkbox"
              checked={form.ghi_nho}
              onChange={(e) => setForm({ ...form, ghi_nho: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
            />
            <span>Ghi nhớ đăng nhập trên thiết bị này</span>
          </label>

          <button type="submit" className="auth-btn-primary">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Đăng nhập</span>
          </button>

          {loiDangNhap && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
              <span>{loiDangNhap.biKhoa ? 'Tài khoản đang bị khóa hoặc gặp sự cố?' : 'Gặp sự cố khi đăng nhập?'}</span>
              <Link
                to={taoDichTroGiup()}
                state={stateTroGiup}
                className="inline-flex items-center gap-1 font-bold text-brand hover:underline"
              >
                <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gửi yêu cầu trợ giúp</span>
              </Link>
            </div>
          )}
        </form>
      </AuthLayout>

      {/* Form nổi Khôi phục mật khẩu */}
      <ModalQuenMatKhau
        open={moQuenMatKhau}
        defaultEmail={form.email}
        onClose={() => setMoQuenMatKhau(false)}
        onSuccess={(emailDaKhoiPhuc) => {
          setForm((prev) => ({ ...prev, email: emailDaKhoiPhuc, mat_khau: '' }));
          setMoQuenMatKhau(false);
        }}
      />
    </>
  );
}
