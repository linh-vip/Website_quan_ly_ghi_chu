import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuth } from '../contexts/AuthContext';
import { useUi } from '../contexts/UiContext';
import AuthHeroPanel from '../components/auth/AuthHeroPanel';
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
    <div className="flex min-h-[100dvh] flex-col justify-between bg-[#F3F5F6] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      {/* Khối Card chính ở giữa màn hình */}
      <main className="my-auto flex w-full items-center justify-center py-2 sm:py-4">
        <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(15,23,42,0.08)] sm:rounded-3xl lg:grid-cols-12">
          {/* Cột trái trên desktop / xuống dưới trên mobile-first */}
          <AuthHeroPanel className="order-2 lg:order-1 lg:col-span-6" />

          {/* Cột phải trên desktop / ưu tiên hiển thị đầu tiên trên mobile */}
          <div className="order-1 flex flex-col justify-center p-5 sm:p-10 lg:order-2 lg:col-span-6 lg:p-12">
            <div>
              <Link to="/dang-nhap" className="group mb-5 inline-flex items-center sm:mb-6">
                <img
                  src="/images/logo.png"
                  alt="Logo GhiChú+"
                  className="h-14 w-auto object-contain drop-shadow-sm transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:drop-shadow-md sm:h-16"
                />
              </Link>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Đăng nhập</h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                Chào mừng bạn trở lại với không gian quản lý chi tiêu của mình.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {/* Địa chỉ Email */}
              <div>
                <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ban@ghichuplus.vn"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                  />
                </div>
              </div>

              {/* Mật khẩu */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="mat_khau" className="block text-xs font-semibold text-slate-700">
                    Mật khẩu
                  </label>
                  <button
                    type="button"
                    onClick={() => setMoQuenMatKhau(true)}
                    className="text-xs font-semibold text-[#043947] hover:underline"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="mat_khau"
                    name="mat_khau"
                    type={hienMatKhau ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={form.mat_khau}
                    onChange={(e) => setForm({ ...form, mat_khau: e.target.value })}
                    placeholder="••••••••"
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

              {/* Ghi nhớ đăng nhập & Trợ giúp đăng nhập */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <label
                  htmlFor="ghi_nho"
                  className="inline-flex cursor-pointer select-none items-center gap-2.5 text-xs text-slate-600"
                >
                  <input
                    id="ghi_nho"
                    type="checkbox"
                    checked={form.ghi_nho}
                    onChange={(e) => setForm({ ...form, ghi_nho: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-[#043947] focus:ring-[#043947]"
                  />
                  <span>Ghi nhớ đăng nhập trên thiết bị này</span>
                </label>

                <Link
                  to="/tro-giup"
                  className="text-xs font-semibold text-[#043947] hover:underline"
                >
                  Trợ giúp
                </Link>
              </div>

              {/* Nút Đăng nhập bo tròn */}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#043947] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#032c37] active:scale-[0.99]"
              >
                <LogIn className="h-4 w-4" />
                <span>Đăng nhập</span>
              </button>
            </form>

            {/* Đường kẻ ngang & Chuyển sang Đăng ký */}
            <div className="mt-7 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
              Chưa có tài khoản?{' '}
              <Link to="/dang-ky" className="font-bold text-[#043947] hover:underline">
                Đăng ký ngay
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Chân trang */}
      <footer className="mx-auto mt-4 flex w-full max-w-6xl flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
        <p>©2026 NoteNest. Dữ liệu ghi chú &amp; chi tiêu được bảo mật riêng tư.</p>
        <div className="flex items-center gap-5">
        </div>
      </footer>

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
    </div>
  );
}