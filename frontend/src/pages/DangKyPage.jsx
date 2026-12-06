import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ShieldCheck, Eye, EyeOff, UserPlus } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuth } from '../contexts/AuthContext';
import { useUi } from '../contexts/UiContext';
import RegisterHeroPanel from '../components/auth/RegisterHeroPanel';

export default function DangKyPage() {
  const [form, setForm] = useState({
    ho_ten: '',
    email: '',
    mat_khau: '',
    mat_khau_confirmation: '',
  });
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [hienXacNhanMatKhau, setHienXacNhanMatKhau] = useState(false);

  const { luuPhienDangNhap } = useAuth();
  const { showLoader, hideLoader, showAlert } = useUi();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    showLoader();
    try {
      const res = await authApi.dangKy(form);
      luuPhienDangNhap(res.data.nguoi_dung, res.data.token, false);
      showAlert('success', res.message);
      navigate('/');
    } catch (err) {
      const firstError = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstError || 'Đăng ký thất bại.');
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
          <RegisterHeroPanel className="order-2 lg:order-1 lg:col-span-6" />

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
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Tạo tài khoản mới</h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                Bắt đầu không gian ghi chú và theo dõi chi tiêu của riêng bạn.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-7">
              {/* Họ và tên */}
              <div>
                <label
                  htmlFor="ho_ten"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Họ và tên
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="ho_ten"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.ho_ten}
                    onChange={(e) => setForm({ ...form, ho_ten: e.target.value })}
                    placeholder="Nguyễn Minh Anh"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3.5 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 sm:py-2.5 sm:text-sm"
                  />
                </div>
              </div>

              {/* Địa chỉ Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ban@ghichuplus.vn"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3.5 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 sm:py-2.5 sm:text-sm"
                  />
                </div>
              </div>

              {/* Mật khẩu */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="mat_khau"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Mật khẩu
                  </label>
                  <span className="text-xs text-slate-400">Tối thiểu 6 ký tự</span>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="mat_khau"
                    type={hienMatKhau ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={form.mat_khau}
                    onChange={(e) => setForm({ ...form, mat_khau: e.target.value })}
                    placeholder="Tạo mật khẩu"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-11 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 sm:py-2.5 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setHienMatKhau((prev) => !prev)}
                    aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-slate-600"
                  >
                    {hienMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Xác nhận mật khẩu */}
              <div>
                <label
                  htmlFor="mat_khau_confirmation"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Xác nhận mật khẩu
                </label>
                <div className="relative">
                  <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="mat_khau_confirmation"
                    type={hienXacNhanMatKhau ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={form.mat_khau_confirmation}
                    onChange={(e) => setForm({ ...form, mat_khau_confirmation: e.target.value })}
                    placeholder="Nhập lại mật khẩu"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-11 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 sm:py-2.5 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setHienXacNhanMatKhau((prev) => !prev)}
                    aria-label={hienXacNhanMatKhau ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-slate-600"
                  >
                    {hienXacNhanMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Nút Đăng ký bo tròn */}
              <div className="pt-1">
                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#043947] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#032c37] active:scale-[0.99]"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Đăng ký</span>
                </button>
              </div>
            </form>

            {/* Đường kẻ ngang & Chuyển sang Đăng nhập */}
            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500 sm:mt-7">
              Đã có tài khoản?{' '}
              <Link to="/dang-nhap" className="font-bold text-[#043947] hover:underline">
                Đăng nhập
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Chân trang */}
      <footer className="mx-auto mt-4 flex w-full max-w-5xl flex-col items-center justify-between gap-2 px-1 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
        <p>© 2026 GhiChú+. Dữ liệu ghi chú được mã hóa riêng tư.</p>
        <div className="flex items-center gap-5">
          <a href="#bao-mat" className="hover:text-slate-600">
            Bảo mật
          </a>
          <a href="#tro-giup" className="hover:text-slate-600">
            Trợ giúp
          </a>
        </div>
      </footer>
    </div>
  );
}