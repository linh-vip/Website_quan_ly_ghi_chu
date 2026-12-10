import { useState, useEffect, useRef } from 'react';
import {
  Mail,
  User,
  FileText,
  Image as ImageIcon,
  Trash2,
  Send,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useUi } from '../../contexts/UiContext';
import { compressImage } from '../../utils/compressImage';

export const LOAI_VAN_DE_OPTIONS = [
  { value: 'tai_khoan_bi_khoa', label: 'Tài khoản bị khóa' },
  { value: 'khong_nhan_duoc_otp', label: 'Không nhận được mã OTP' },
  { value: 'loi_dang_nhap', label: 'Lỗi đăng nhập' },
  { value: 'khac', label: 'Khác' },
];

const LOAI_VAN_DE_HOP_LE = new Set(LOAI_VAN_DE_OPTIONS.map((item) => item.value));

export default function FormGuiTroGiup({
  initialEmail = '',
  initialLoaiVanDe = 'loi_dang_nhap',
  dangGui = false,
  onSubmit,
}) {
  const { showAlert } = useUi();
  const inputAnhRef = useRef(null);

  const vanDeMacDinh = LOAI_VAN_DE_HOP_LE.has(initialLoaiVanDe)
    ? initialLoaiVanDe
    : 'loi_dang_nhap';

  const [form, setForm] = useState({
    ho_ten: '',
    email_lien_he: initialEmail,
    loai_van_de: vanDeMacDinh,
    noi_dung: '',
  });
  const [anhMinhChung, setAnhMinhChung] = useState(null);
  const [xemTruocAnh, setXemTruocAnh] = useState(null);
  const [dangNenAnh, setDangNenAnh] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      email_lien_he: initialEmail || prev.email_lien_he,
      loai_van_de: LOAI_VAN_DE_HOP_LE.has(initialLoaiVanDe)
        ? initialLoaiVanDe
        : prev.loai_van_de,
    }));
  }, [initialEmail, initialLoaiVanDe]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    const chuDeLabel =
      LOAI_VAN_DE_OPTIONS.find((item) => item.value === form.loai_van_de)?.label ||
      'Yêu cầu trợ giúp đăng nhập';

    const formData = new FormData();
    formData.append('ho_ten', form.ho_ten.trim());
    formData.append('email_lien_he', form.email_lien_he.trim());
    formData.append('loai_van_de', form.loai_van_de);
    formData.append('tieu_de', chuDeLabel);
    formData.append('noi_dung', form.noi_dung.trim());
    if (anhMinhChung) {
      formData.append('anh_minh_chung', anhMinhChung);
    }

    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tro_giup_ho_ten" className="auth-label">
            Họ và tên <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="auth-input-icon" aria-hidden="true" />
            <input
              id="tro_giup_ho_ten"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={form.ho_ten}
              onChange={(e) => setForm({ ...form, ho_ten: e.target.value })}
              placeholder="Nguyễn Văn A"
              className="auth-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tro_giup_email" className="auth-label">
            Email nhận phản hồi <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="auth-input-icon" aria-hidden="true" />
            <input
              id="tro_giup_email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={150}
              value={form.email_lien_he}
              onChange={(e) => setForm({ ...form, email_lien_he: e.target.value })}
              placeholder="ban@ghichuplus.vn"
              className="auth-input"
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="tro_giup_chu_de" className="auth-label">
          Chủ đề sự cố <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <ShieldAlert className="auth-input-icon" aria-hidden="true" />
          <select
            id="tro_giup_chu_de"
            required
            value={form.loai_van_de}
            onChange={(e) => setForm({ ...form, loai_van_de: e.target.value })}
            className="auth-input"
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
        <label htmlFor="tro_giup_noi_dung" className="auth-label">
          Nội dung chi tiết <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <FileText
            className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <textarea
            id="tro_giup_noi_dung"
            rows={4}
            required
            maxLength={2000}
            value={form.noi_dung}
            onChange={(e) => setForm({ ...form, noi_dung: e.target.value })}
            placeholder="Mô tả chi tiết tình trạng bạn đang gặp phải (ví dụ: báo tài khoản bị khóa, không nhận được OTP, thông báo lỗi)..."
            className="auth-input resize-y pl-10"
          />
        </div>
      </div>

      {/* Tùy chọn tải ảnh chụp màn hình lỗi */}
      <div>
        <label className="auth-label">Ảnh chụp màn hình lỗi (tùy chọn)</label>

        {xemTruocAnh ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
            <img
              src={xemTruocAnh}
              alt="Ảnh minh chứng"
              className="max-h-44 w-full rounded-xl object-contain"
            />
            <button
              type="button"
              onClick={goAnh}
              className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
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
            className="flex min-h-[76px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-center transition hover:border-brand hover:bg-slate-100/70 disabled:opacity-60"
          >
            <ImageIcon className="h-5 w-5 text-brand" />
            <span className="mt-1 text-xs font-semibold text-slate-700">
              {dangNenAnh ? 'Đang nén ảnh...' : 'Bấm để đính kèm ảnh chụp lỗi'}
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

      <button
        type="submit"
        disabled={dangGui || dangNenAnh}
        className="auth-btn-primary"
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
    </form>
  );
}
