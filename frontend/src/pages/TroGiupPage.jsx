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
  Search,
  Clock,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { troGiupApi } from '../api/troGiupApi';
import { useUi } from '../contexts/UiContext';
import { compressImage } from '../utils/compressImage';

const LOAI_VAN_DE_OPTIONS = [
  { value: 'tai_khoan_bi_khoa', label: 'Tài khoản bị khóa' },
  { value: 'khong_nhan_duoc_otp', label: 'Không nhận được yêu cầu/mã khôi phục mật khẩu' },
  { value: 'khac', label: 'Vấn đề đăng nhập khác' },
];

const LOAI_VAN_DE_LABEL = LOAI_VAN_DE_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

function dinhDangThoiGian(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function TroGiupPage() {
  const { showAlert } = useUi();
  const inputAnhRef = useRef(null);

  const [emailKiemTra, setEmailKiemTra] = useState('');
  const [dangKiemTra, setDangKiemTra] = useState(false);
  const [loiKiemTra, setLoiKiemTra] = useState('');
  const [ketQuaKiemTra, setKetQuaKiemTra] = useState(null);

  const [form, setForm] = useState({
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

  const thucHienKiemTraEmail = async (emailCanKiemTra) => {
    const emailSach = emailCanKiemTra.trim();
    if (!emailSach) return;

    setDangKiemTra(true);
    setLoiKiemTra('');

    try {
      const res = await troGiupApi.kiemTraEmail(emailSach);
      setKetQuaKiemTra(res.data);
      setKetQuaThanhCong(null);
      setForm({
        loai_van_de: res.data?.nguoi_dung?.bi_khoa ? 'tai_khoan_bi_khoa' : 'khac',
        tieu_de: '',
        noi_dung: '',
      });
      goAnh();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      const thongBao = firstErr || 'Không thể kiểm tra email. Vui lòng thử lại.';
      setLoiKiemTra(thongBao);
      setKetQuaKiemTra(null);
      showAlert('error', thongBao);
    } finally {
      setDangKiemTra(false);
    }
  };

  const xuLyKiemTraEmail = async (e) => {
    e.preventDefault();
    await thucHienKiemTraEmail(emailKiemTra);
  };

  const datLaiKiemTra = () => {
    setKetQuaKiemTra(null);
    setKetQuaThanhCong(null);
    setLoiKiemTra('');
    setForm({
      loai_van_de: 'tai_khoan_bi_khoa',
      tieu_de: '',
      noi_dung: '',
    });
    goAnh();
  };

  const xuLyGuiYeuCau = async (e) => {
    e.preventDefault();
    if (!ketQuaKiemTra?.nguoi_dung || ketQuaKiemTra.co_yeu_cau_cho_xu_ly) return;

    setDangGui(true);

    try {
      const formData = new FormData();
      formData.append('ho_ten', ketQuaKiemTra.nguoi_dung.ho_ten);
      formData.append('email_lien_he', ketQuaKiemTra.nguoi_dung.email);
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
                  <strong>Tài khoản bị khóa:</strong> Tài khoản có thể bị tạm khóa khi phát hiện truy cập bất thường hoặc vi phạm quy định. Hãy nhập email tài khoản bên dưới để kiểm tra và gửi yêu cầu hỗ trợ.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Nội dung chính */}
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
                onClick={() => thucHienKiemTraEmail(ketQuaThanhCong.email_lien_he)}
                disabled={dangKiemTra}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
              >
                {dangKiemTra && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Xem yêu cầu đang chờ</span>
              </button>
              <Link
                to="/dang-nhap"
                className="rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37] sm:text-sm"
              >
                Quay lại đăng nhập
              </Link>
            </div>
          </div>
        ) : !ketQuaKiemTra ? (
          /* Bước 1: Nhập email tài khoản để kiểm tra */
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
                  Nhập email tài khoản đã đăng ký để kiểm tra yêu cầu hiện có hoặc tạo yêu cầu hỗ trợ mới.
                </p>
              </div>
            </div>

            <form onSubmit={xuLyKiemTraEmail} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email tài khoản <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    maxLength={150}
                    value={emailKiemTra}
                    onChange={(e) => {
                      setEmailKiemTra(e.target.value);
                      if (loiKiemTra) setLoiKiemTra('');
                    }}
                    placeholder="email@domain.com"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15"
                  />
                </div>
                {loiKiemTra && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{loiKiemTra}</p>
                )}
              </div>

              <div className="flex items-center justify-end border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={dangKiemTra}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#043947] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#032c37] disabled:opacity-60 sm:w-auto"
                >
                  {dangKiemTra ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang kiểm tra...</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      <span>Kiểm tra tài khoản</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Bước 2: Hiển thị yêu cầu chưa xử lý HOẶC Form tạo yêu cầu mới */
          <div className="space-y-4">
            {/* Thanh thông tin tài khoản đã xác minh */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs sm:px-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#043947]/10 text-[#043947]">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 sm:text-sm">
                    {ketQuaKiemTra.nguoi_dung.ho_ten}
                  </p>
                  <p className="text-xs text-slate-500">{ketQuaKiemTra.nguoi_dung.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={datLaiKiemTra}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Kiểm tra email khác</span>
              </button>
            </div>

            {ketQuaKiemTra.co_yeu_cau_cho_xu_ly ? (
              /* Trường hợp A: Đã có yêu cầu chưa xử lý -> Hiển thị và không cho tạo mới */
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8">
                <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-sky-900">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                  <div className="text-xs sm:text-sm">
                    <p className="font-bold">Bạn đang có yêu cầu trợ giúp chưa được xử lý</p>
                    <p className="mt-0.5 text-sky-800/90">
                      Hệ thống không cho phép tạo thêm yêu cầu mới khi yêu cầu hiện tại đang chờ quản trị viên xử lý. Vui lòng theo dõi thông tin bên dưới hoặc kiểm tra email để nhận phản hồi.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {ketQuaKiemTra.yeu_cau_cho_xu_ly.map((yeuCau) => (
                    <div
                      key={yeuCau.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#043947]/10 px-2.5 py-1 font-mono text-xs font-bold text-[#043947]">
                            {yeuCau.ma_yeu_cau}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                            <Clock className="h-3 w-3" />
                            Chờ xử lý
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">
                          Gửi lúc: {dinhDangThoiGian(yeuCau.created_at)}
                        </span>
                      </div>

                      <div className="mt-3 space-y-2 text-xs sm:text-sm">
                        <p className="text-slate-500">
                          <strong className="text-slate-700">Loại vấn đề:</strong>{' '}
                          {LOAI_VAN_DE_LABEL[yeuCau.loai_van_de] || yeuCau.loai_van_de}
                        </p>
                        <p className="text-slate-800">
                          <strong className="text-slate-700">Tiêu đề:</strong> {yeuCau.tieu_de}
                        </p>
                        <div>
                          <p className="font-semibold text-slate-700">Nội dung chi tiết:</p>
                          <p className="mt-1 whitespace-pre-line rounded-xl border border-slate-200/80 bg-white p-3 text-slate-700">
                            {yeuCau.noi_dung}
                          </p>
                        </div>

                        {yeuCau.anh_minh_chung && (
                          <div>
                            <p className="mb-1.5 font-semibold text-slate-700">Ảnh minh chứng:</p>
                            <a
                              href={yeuCau.anh_minh_chung}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5"
                            >
                              <img
                                src={yeuCau.anh_minh_chung}
                                alt="Ảnh minh chứng"
                                className="max-h-48 rounded-lg object-contain"
                              />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Trường hợp B: Chưa có yêu cầu chờ xử lý -> Cho tạo mới với thông tin gán sẵn không cho sửa */
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#043947]/10 text-[#043947]">
                    <LifeBuoy className="h-5 w-5" />
                  </span>
                  <div>
                    <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                      Tạo yêu cầu trợ giúp
                    </h1>
                    <p className="text-xs text-slate-500">
                      Thông tin tài khoản của bạn đã được gán sẵn. Vui lòng mô tả sự cố để quản trị viên hỗ trợ.
                    </p>
                  </div>
                </div>

                <form onSubmit={xuLyGuiYeuCau} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>Họ và tên</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-normal text-slate-400">
                          <Lock className="h-3 w-3" />
                          Cố định
                        </span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          readOnly
                          disabled
                          value={ketQuaKiemTra.nguoi_dung.ho_ten}
                          className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-3.5 text-sm text-slate-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>Email tài khoản</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-normal text-slate-400">
                          <Lock className="h-3 w-3" />
                          Cố định
                        </span>
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          readOnly
                          disabled
                          value={ketQuaKiemTra.nguoi_dung.email}
                          className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-3.5 text-sm text-slate-600"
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
        )}
      </div>
    </div>
  );
}
