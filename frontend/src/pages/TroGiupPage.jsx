import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, RotateCcw } from 'lucide-react';
import { troGiupApi } from '../api/troGiupApi';
import { useUi } from '../contexts/UiContext';
import AuthLayout from '../components/auth/AuthLayout';
import FormGuiTroGiup from '../components/tro-giup/FormGuiTroGiup';

const HERO_TRO_GIUP = {
  title: 'Hỗ trợ khôi phục và xử lý sự cố đăng nhập nhanh chóng.',
  description:
    'Nếu bạn không thể truy cập tài khoản hoặc gặp lỗi khi xác thực, hãy gửi thông tin để quản trị viên kiểm tra và phản hồi qua email.',
  features: [
    {
      icon: 'shield',
      title: 'Mở khóa tài khoản',
      text: 'Hỗ trợ xác minh và mở lại tài khoản bị tạm khóa.',
    },
    {
      icon: 'note',
      title: 'Sự cố mã OTP',
      text: 'Kiểm tra nguyên nhân chưa nhận được mã xác nhận khôi phục mật khẩu.',
    },
    {
      icon: 'receipt',
      title: 'Phản hồi qua Email',
      text: 'Kết quả xử lý được gửi trực tiếp về hộp thư bạn đã cung cấp.',
    },
  ],
};

export default function TroGiupPage() {
  const { showAlert } = useUi();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialEmail =
    (location.state?.email || searchParams.get('email') || '').trim();
  const initialLoaiVanDe =
    location.state?.goiYVanDe || searchParams.get('van_de') || 'loi_dang_nhap';

  const [dangGui, setDangGui] = useState(false);
  const [ketQuaThanhCong, setKetQuaThanhCong] = useState(null);

  const xuLyGuiYeuCau = async (formData) => {
    setDangGui(true);
    try {
      const res = await troGiupApi.guiYeuCau(formData);
      setKetQuaThanhCong(res.data);
      showAlert('success', res.message || 'Đã gửi yêu cầu trợ giúp thành công.');
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr || 'Không thể gửi yêu cầu trợ giúp. Vui lòng thử lại.');
    } finally {
      setDangGui(false);
    }
  };

  return (
    <AuthLayout
      title={ketQuaThanhCong ? 'Đã tiếp nhận yêu cầu' : 'Trợ giúp đăng nhập'}
      description={
        ketQuaThanhCong
          ? 'Yêu cầu của bạn đã được chuyển tới bộ phận quản trị để kiểm tra và phản hồi.'
          : 'Điền thông tin liên hệ và mô tả sự cố bạn gặp phải khi đăng nhập.'
      }
      hero={HERO_TRO_GIUP}
      footer={
        <Link
          to="/dang-nhap"
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 font-bold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại đăng nhập</span>
        </Link>
      }
    >
      <div className="mt-4">
        <Link
          to="/dang-nhap"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại đăng nhập</span>
        </Link>
      </div>

      {ketQuaThanhCong ? (
        <div className="mt-5 space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-center sm:p-6">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </span>

          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Gửi yêu cầu trợ giúp thành công!
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Quản trị viên sẽ kiểm tra sự cố và gửi thư phản hồi đến địa chỉ email:
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand shadow-2xs ring-1 ring-emerald-200 sm:text-sm">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ketQuaThanhCong.email_lien_he}</span>
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-brand/25 bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Mã yêu cầu tham chiếu
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold tracking-wider text-brand">
              {ketQuaThanhCong.ma_yeu_cau}
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Vui lòng kiểm tra hộp thư đến (và cả mục Spam / Thư rác) để không bỏ lỡ phản hồi từ quản trị viên.
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setKetQuaThanhCong(null)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Gửi yêu cầu khác</span>
            </button>
            <Link
              to="/dang-nhap"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-dark sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại đăng nhập</span>
            </Link>
          </div>
        </div>
      ) : (
        <FormGuiTroGiup
          initialEmail={initialEmail}
          initialLoaiVanDe={initialLoaiVanDe}
          dangGui={dangGui}
          onSubmit={xuLyGuiYeuCau}
        />
      )}
    </AuthLayout>
  );
}
