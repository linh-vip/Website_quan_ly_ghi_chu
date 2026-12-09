import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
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

  const { luuPhienDangNhap } = useAuth();
  const { showLoader, hideLoader, showAlert } = useUi();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    showLoader();
    try {
      const res = await authApi.dangNhap(form);
      luuPhienDangNhap(res.data.nguoi_dung, res.data.token, form.ghi_nho);
      showAlert('success', res.message);
      navigate(res.data.nguoi_dung.vai_tro === 'quan_tri_vien' ? '/admin/tai-khoan' : '/');
    } catch (err) {
      const msg = err.errors?.email?.[0] || err.message || 'Đăng nhập thất bại.';
      showAlert('error', msg);
    } finally {
      hideLoader();
    }
  };

  return (
    <>
      <AuthLayout
        title="Đăng nhập"
        description="Chào mừng bạn trở lại với không gian quản lý chi tiêu của mình."
        footer={
          <>
            Chưa có tài khoản?{' '}
            <Link to="/dang-ky" className="font-bold text-brand hover:underline">
              Đăng ký ngay
            </Link>
          </>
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
