import { useState, useEffect, useRef } from 'react';
import {
  LifeBuoy,
  X,
  Loader2,
  ExternalLink,
  Unlock,
  CheckCircle2,
  XCircle,
  Send,
  Mail,
} from 'lucide-react';
import { useModalBehavior } from '../../hooks/useModalBehavior';

const NHAN_LOAI_VAN_DE = {
  tai_khoan_bi_khoa: 'Tài khoản bị khóa',
  khong_nhan_duoc_otp: 'Không nhận được OTP',
  loi_dang_nhap: 'Lỗi đăng nhập',
  khac: 'Vấn đề khác',
};

const MAU_PHAN_HOI_NHANH = [
  {
    nhan: 'Đã tiếp nhận kiểm tra',
    noiDung:
      'Quản trị viên đã tiếp nhận yêu cầu trợ giúp của bạn và đang tiến hành kiểm tra chi tiết. Vui lòng theo dõi email để nhận kết quả cập nhật.',
  },
  {
    nhan: 'Đã khắc phục lỗi',
    noiDung:
      'Yêu cầu của bạn đã được xử lý và khắc phục hoàn tất. Bạn có thể đăng nhập lại vào hệ thống ngay bây giờ.',
  },
  {
    nhan: 'Hướng dẫn thao tác',
    noiDung:
      'Vui lòng kiểm tra thêm thư mục Spam / Thư rác trong hộp thư của bạn để tìm email mã xác nhận, hoặc sử dụng chức năng Quên mật khẩu trên màn hình đăng nhập.',
  },
];

export default function ModalGiaiQuyetTroGiup({ yeuCau, onClose, onSubmit }) {
  const [trangThai, setTrangThai] = useState('da_giai_quyet');
  const [phanHoi, setPhanHoi] = useState('');
  const [moKhoaTaiKhoan, setMoKhoaTaiKhoan] = useState(false);
  const [dangGui, setDangGui] = useState(false);
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: Boolean(yeuCau),
    onClose,
    containerRef: modalRef,
  });

  useEffect(() => {
    if (yeuCau) {
      setTrangThai(yeuCau.trang_thai === 'tu_choi' ? 'tu_choi' : 'da_giai_quyet');
      setPhanHoi(yeuCau.phan_hoi_admin || '');
      setMoKhoaTaiKhoan(Boolean(yeuCau.tai_khoan_khop?.bi_khoa));
      setDangGui(false);
    }
  }, [yeuCau]);

  if (!yeuCau) return null;

  const taiKhoanBiKhoa = Boolean(yeuCau.tai_khoan_khop?.bi_khoa);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phanHoi.trim()) return;

    setDangGui(true);
    try {
      await onSubmit(yeuCau.id, {
        trang_thai: trangThai,
        phan_hoi_admin: phanHoi.trim(),
        mo_khoa_tai_khoan: taiKhoanBiKhoa ? moKhoaTaiKhoan : false,
      });
    } finally {
      setDangGui(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#043947]/10 text-[#043947] dark:bg-teal-900/40 dark:text-teal-300">
              <LifeBuoy className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
                  Xử lý yêu cầu trợ giúp
                </h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-[#043947] dark:bg-slate-800 dark:text-teal-300">
                  {yeuCau.ma_yeu_cau}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {yeuCau.ho_ten} • {yeuCau.email_lien_he}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={dangGui}
            aria-label="Đóng"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chi tiết yêu cầu */}
        <div className="mt-4 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/60 sm:text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Loại vấn đề:{' '}
              <span className="text-[#043947] dark:text-teal-300">
                {NHAN_LOAI_VAN_DE[yeuCau.loai_van_de] || yeuCau.loai_van_de}
              </span>
            </span>
            {yeuCau.tai_khoan_khop ? (
              yeuCau.tai_khoan_khop.bi_khoa ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  Tài khoản đang bị khóa
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Tài khoản đang hoạt động
                </span>
              )
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                Email ngoài hệ thống
              </span>
            )}
          </div>

          <div>
            <p className="font-bold text-slate-900 dark:text-slate-100">{yeuCau.tieu_de}</p>
            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              {yeuCau.noi_dung}
            </p>
          </div>

          {yeuCau.anh_minh_chung && (
            <div className="pt-1">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Ảnh minh chứng:</span>
                <a
                  href={yeuCau.anh_minh_chung}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#043947] hover:underline dark:text-teal-300"
                >
                  <span>Mở ảnh gốc</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <img
                src={yeuCau.anh_minh_chung}
                alt="Ảnh minh chứng"
                loading="lazy"
                decoding="async"
                className="max-h-56 w-full rounded-xl border border-slate-200 bg-white object-contain dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          )}
        </div>

        {/* Form phản hồi của Admin */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {taiKhoanBiKhoa && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 sm:text-sm">
              <input
                type="checkbox"
                checked={moKhoaTaiKhoan}
                onChange={(e) => setMoKhoaTaiKhoan(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Unlock className="h-3.5 w-3.5" />
                  Mở khóa tài khoản này đồng thời khi lưu
                </span>
                {yeuCau.tai_khoan_khop?.ly_do_khoa && (
                  <p className="mt-0.5 text-xs text-emerald-800/80">
                    Lý do khóa hiện tại: {yeuCau.tai_khoan_khop.ly_do_khoa}
                  </p>
                )}
              </div>
            </label>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Trạng thái xử lý
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTrangThai('da_giai_quyet')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                  trangThai === 'da_giai_quyet'
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Đã giải quyết</span>
              </button>
              <button
                type="button"
                onClick={() => setTrangThai('tu_choi')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                  trangThai === 'tu_choi'
                    ? 'border-rose-600 bg-rose-600 text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <XCircle className="h-4 w-4" />
                <span>Từ chối</span>
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nội dung phản hồi gửi người dùng <span className="text-rose-500">*</span>
              </label>
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {MAU_PHAN_HOI_NHANH.map((mau) => {
                const dangChon = phanHoi === mau.noiDung;
                return (
                  <button
                    key={mau.nhan}
                    type="button"
                    onClick={() => setPhanHoi(mau.noiDung)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      dangChon
                        ? 'border-[#043947] bg-[#043947] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {mau.nhan}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={3}
              required
              maxLength={2000}
              value={phanHoi}
              onChange={(e) => setPhanHoi(e.target.value)}
              placeholder="Nhập hướng dẫn hoặc kết quả xử lý để gửi về email người dùng..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 md:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#043947] dark:text-teal-300" />
              <span>
                Email phản hồi sẽ được gửi tới:{' '}
                <strong className="text-slate-900 dark:text-slate-100">{yeuCau.email_lien_he}</strong>
              </span>
            </span>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={dangGui}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:text-sm"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={dangGui}
              className="inline-flex items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:text-sm"
            >
              {dangGui ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang gửi phản hồi...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Gửi phản hồi &amp; Cập nhật</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
