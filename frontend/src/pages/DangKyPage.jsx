import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ShieldCheck, Eye, EyeOff, UserPlus } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuth } from '../contexts/AuthContext';
import { useUi } from '../contexts/UiContext';
import AuthLayout from '../components/auth/AuthLayout';

const HERO = {
  title: 'Bắt đầu không gian ghi chú thông minh trong 30 giây.',
  description:
    'Tạo tài khoản để lưu giữ ý tưởng, sắp xếp công việc và kiểm soát chi tiêu hằng ngày tại một nơi duy nhất.',
  features: [
    {
      icon: 'note',
      title: 'Ghi chú cá nhân',
      text: 'Tạo ghi chú, danh sách việc cần làm và gắn thẻ phân loại.',
    },
    {
      icon: 'chart',
      title: 'Theo dõi chi tiêu',
      text: 'Ghi lại thu chi hằng ngày và xem báo cáo theo thời gian.',
    },
    {
      icon: 'shield',
      title: 'Riêng tư',
      text: 'Dữ liệu chỉ thuộc về tài khoản của bạn.',
    },
  ],
};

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
    <AuthLayout
      title="Tạo tài khoản mới"
      description="Bắt đầu không gian ghi chú và theo dõi chi tiêu của riêng bạn."
      hero={HERO}
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link to="/dang-nhap" className="font-bold text-brand hover:underline">
            Đăng nhập
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-7">
        {/* Họ và tên */}
        <div>
          <label htmlFor="ho_ten" className="auth-label">
            Họ và tên
          </label>
          <div className="relative">
            <User className="auth-input-icon" aria-hidden="true" />
            <input
              id="ho_ten"
              type="text"
              autoComplete="name"
              required
              value={form.ho_ten}
              onChange={(e) => setForm({ ...form, ho_ten: e.target.value })}
              placeholder="Nguyễn Minh Anh"
              className="auth-input"
            />
          </div>
        </div>

        {/* Địa chỉ Email */}
        <div>
          <label htmlFor="email" className="auth-label">
            Địa chỉ Email
          </label>
          <div className="relative">
            <Mail className="auth-input-icon" aria-hidden="true" />
            <input
              id="email"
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
            <span className="text-xs text-slate-400">Tối thiểu 6 ký tự</span>
          </div>
          <div className="relative">
            <Lock className="auth-input-icon" aria-hidden="true" />
            <input
              id="mat_khau"
              type={hienMatKhau ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={6}
              value={form.mat_khau}
              onChange={(e) => setForm({ ...form, mat_khau: e.target.value })}
              placeholder="Tạo mật khẩu"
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

        {/* Xác nhận mật khẩu */}
        <div>
          <label htmlFor="mat_khau_confirmation" className="auth-label">
            Xác nhận mật khẩu
          </label>
          <div className="relative">
            <ShieldCheck className="auth-input-icon" aria-hidden="true" />
            <input
              id="mat_khau_confirmation"
              type={hienXacNhanMatKhau ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={6}
              value={form.mat_khau_confirmation}
              onChange={(e) => setForm({ ...form, mat_khau_confirmation: e.target.value })}
              placeholder="Nhập lại mật khẩu"
              className="auth-input pr-11"
            />
            <button
              type="button"
              onClick={() => setHienXacNhanMatKhau((prev) => !prev)}
              aria-label={hienXacNhanMatKhau ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
              className="auth-icon-btn"
            >
              {hienXacNhanMatKhau ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="pt-1">
          <button type="submit" className="auth-btn-primary">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Đăng ký</span>
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
