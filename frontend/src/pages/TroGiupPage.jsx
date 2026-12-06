import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  LifeBuoy,
  Mail,
  User,
  HelpCircle,
  FileText,
  Image as ImageIcon,
  Trash2,
  Send,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { troGiupApi } from '../api/troGiupApi';
import { useUi } from '../contexts/UiContext';
import { compressImage } from '../utils/compressImage';

const LOAI_VAN_DE_OPTIONS = [
  { value: 'tai_khoan_bi_khoa', label: 'Tài khoản bị khóa' },
  { value: 'khong_nhan_duoc_otp', label: 'Không nhận được yêu cầu/mã khôi phục mật khẩu' },
  { value: 'khac', label: 'Vấn đề đăng nhập khác' },
];

export default function TroGiupPage() {
  const { showAlert } = useUi();
  const inputAnhRef = useRef(null);

  const [form, setForm] = useState({
    ho_ten: '',
    email_lien_he: '',
    loai_van_de: 'tai_khoan_bi_khoa',
    tieu_de: '',
    noi_dung: '',
  });
  const [anhMinhChung, setAnhMinhChung] = useState(null);
  const [xemTruocAnh, setXemTruocAnh] = useState(null);
  const [dangNenAnh, setDangNenAnh] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  const [ketQuaThanhCong, setKetQuaThanhCong] = useState(null);

  useEffect(() => {
    return () => {
      if (xemTruocAnh) URL.revokeObjectURL(xemTruocAnh);
    };
  }, [xemTruocAnh]);

  const chonAnh = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type?.startsWith('image/')) {
      showAlert('error', 'Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WEBP, GIF).');
      return;
    }

    if (xemTruocAnh) URL.revokeObjectURL(xemTruocAnh);

    setDangNenAnh(true);
    try {
      const compressed = await compressImage(file);
      setAnhMinhChung(compressed);
      setXemTruocAnh(URL.createObjectURL(compressed));
    } finally {
      setDangNenAnh(false);
    }
  };

  const goAnh = () => {
    if (xemTruocAnh) URL.revokeObjectURL(xemTruocAnh);
    setAnhMinhChung(null);
    setXemTruocAnh(null);
    if (inputAnhRef.current) inputAnhRef.current.value = '';
  };

  const xuLyGuiYeuCau = async (e) => {
    e.preventDefault();
    setDangGui(true);

    try {
      const formData = new FormData();
      formData.append('ho_ten', form.ho_ten.trim());
      formData.append('email_lien_he', form.email_lien_he.trim());
      formData.append('loai_van_de', form.loai_van_de);
      formData.append('tieu_de', form.tieu_de.trim());
      formData.append('noi_dung', form.noi_dung.trim());
      if (anhMinhChung) {
        formData.append('anh_minh_chung', anhMinhChung);
      }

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

  const taoYeuCauMoi = () => {
    setKetQuaThanhCong(null);
    setForm({
      ho_ten: '',
      email_lien_he: '',
      loai_van_de: 'tai_khoan_bi_khoa',
      tieu_de: '',
      noi_dung: '',
    });
    goAnh();
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Thanh đầu trang */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/dang-nhap" className="inline-flex items-center gap-2.5">
            <img src="/images/logo.png" alt="Logo" className="h-9 w-auto object-contain" />
          </Link>

          <Link
            to="/dang-nhap"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại đăng nhập</span>
          </Link>
        </div>

        {/* Khung gợi ý xử lý nhanh */}
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="space-y-1.5 text-xs text-amber-900 sm:text-sm">
              <h2 className="font-bold">Gợi ý kiểm tra nhanh trước khi gửi yêu cầu</h2>
              <ul className="list-disc space-y-1 pl-4 text-xs text-amber-800/95">
                <li>
                  <strong>Chưa nhận được mã OTP khôi phục mật khẩu:</strong> Vui lòng kiểm tra thêm thư mục{' '}
                  <strong>Spam / Thư rác</strong> hoặc <strong>Quảng cáo</strong> trong hộp thư của bạn (mỗi tài khoản tối đa 3 lần gửi/ngày).
                </li>
                <li>
                  <strong>Tài khoản bị khóa:</strong> Tài khoản có thể bị tạm khóa khi phát hiện truy cập bất thường hoặc vi phạm quy định. Hãy gửi yêu cầu bên dưới để quản trị viên xem xét mở khóa.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Nội dung chính: Thông báo thành công hoặc Form gửi yêu cầu */}
        {ketQuaThanhCong ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h1 className="mt-4 text-lg font-bold text-slate-900 sm:text-xl">
              Yêu cầu trợ giúp đã được tiếp nhận
            </h1>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
              Quản trị viên sẽ kiểm tra và gửi kết quả phản hồi về email{' '}
              <strong className="text-slate-800">{ketQuaThanhCong.email_lien_he}</strong>.
            </p>

            <div className="mx-auto mt-5 max-w-xs rounded-2xl border border-dashed border-[#043947]/30 bg-slate-50 px-5 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Mã yêu cầu của bạn
              </p>
              <p className="mt-1 font-mono text-xl font-bold tracking-wider text-[#043947]">
                {ketQuaThanhCong.ma_yeu_cau}
              </p>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Vui lòng lưu lại mã yêu cầu và kiểm tra hộp thư (kể cả mục Spam) để nhận phản hồi sớm nhất.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={taoYeuCauMoi}
                className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
              >
                Gửi yêu cầu khác
              </button>
              <Link
                to="/dang-nhap"
                className="rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37] sm:text-sm"
              >
                Quay lại đăng nhập
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#043947]/10 text-[#043947]">
                <LifeBuoy className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Trợ giúp đăng nhập
                </h1>
                <p className="text-xs text-slate-500">
                  Mô tả sự cố bạn đang gặp phải để quản trị viên hỗ trợ xử lý.
                </p>
              </div>
            </div>

            <form onSubmit={xuLyGuiYeuCau} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Họ và tên <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={form.ho_ten}
                      onChange={(e) => setForm({ ...form, ho_ten: e.target.value })}
                      placeholder="Nguyễn Văn A"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email liên hệ <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      maxLength={150}
                      value={form.email_lien_he}
                      onChange={(e) => setForm({ ...form, email_lien_he: e.target.value })}
                      placeholder="email@domain.com"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Loại vấn đề <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <ShieldAlert className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    value={form.loai_van_de}
                    onChange={(e) => setForm({ ...form, loai_van_de: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                  >
                    {LOAI_VAN_DE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Tiêu đề <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <HelpCircle className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={form.tieu_de}
                    onChange={(e) => setForm({ ...form, tieu_de: e.target.value })}
                    placeholder="Ví dụ: Nhờ kiểm tra mở khóa tài khoản..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nội dung chi tiết <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <textarea
                    rows={4}
                    required
                    maxLength={2000}
                    value={form.noi_dung}
                    onChange={(e) => setForm({ ...form, noi_dung: e.target.value })}
                    placeholder="Mô tả rõ tình trạng gặp phải, thời điểm xảy ra sự cố..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                  />
                </div>
              </div>

              {/* Tùy chọn tải ảnh chụp màn hình lỗi */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ảnh chụp màn hình lỗi (tùy chọn)
                </label>

                {xemTruocAnh ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                    <img
                      src={xemTruocAnh}
                      alt="Ảnh minh chứng"
                      className="max-h-48 w-full rounded-xl object-contain"
                    />
                    <button
                      type="button"
                      onClick={goAnh}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Gỡ ảnh đã chọn</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => inputAnhRef.current?.click()}
                    disabled={dangNenAnh || dangGui}
                    className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-4 text-center transition hover:border-[#043947] hover:bg-slate-100/70 disabled:opacity-60"
                  >
                    <ImageIcon className="h-5 w-5 text-[#043947]" />
                    <span className="mt-1.5 text-xs font-semibold text-slate-700">
                      {dangNenAnh ? 'Đang nén ảnh...' : 'Bấm để chọn ảnh chụp màn hình lỗi'}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      Hỗ trợ JPG, PNG, WEBP, GIF (tối đa 10MB)
                    </span>
                  </button>
                )}

                <input
                  ref={inputAnhRef}
                  type="file"
                  accept="image/*"
                  onChange={chonAnh}
                  className="hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={dangGui || dangNenAnh}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#043947] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60 sm:w-auto"
                >
                  {dangGui || dangNenAnh ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{dangNenAnh ? 'Đang nén ảnh...' : 'Đang gửi yêu cầu...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Gửi yêu cầu trợ giúp</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
