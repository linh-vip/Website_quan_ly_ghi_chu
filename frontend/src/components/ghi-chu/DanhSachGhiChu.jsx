import {
  Pencil,
  Trash2,
  Paperclip,
  ReceiptText,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { dinhDangTien } from '../thong-ke/TheTongQuanThuChi';
import IconDanhMuc from '../common/IconDanhMuc';

export default function DanhSachGhiChu({
  danhSach = [],
  phanTrang,
  dangXemThungRac = false,
  onSua,
  onXoa,
  onKhoiPhuc,
  onXoaVinhVien,
  onXemTep,
  onChuyenTrang,
  onThemMoi,
}) {
  if (danhSach.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-4 py-14 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <ReceiptText className="h-6 w-6" />
        </span>
        <h3 className="mt-3 text-sm font-bold text-slate-800">
          {dangXemThungRac ? 'Thùng rác đang trống' : 'Chưa có ghi chú nào phù hợp'}
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          {dangXemThungRac
            ? 'Các ghi chú bạn chuyển vào thùng rác sẽ xuất hiện tại đây để khôi phục hoặc xóa vĩnh viễn.'
            : 'Hãy thử thay đổi bộ lọc thời gian hoặc bấm nút bên dưới để ghi lại khoản thu chi mới.'}
        </p>
        {!dangXemThungRac && (
          <button
            type="button"
            onClick={onThemMoi}
            className="mt-4 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
          >
            + Tạo ghi chú mới
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      <div className="divide-y divide-slate-100">
        {danhSach.map((item) => {
          const laKhoanThu = item.loai_giao_dich === 'thu';

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                  style={{ backgroundColor: item.mau_sac || '#043947' }}
                >
                  <IconDanhMuc
                    bieuTuong={item.bieu_tuong}
                    tenDanhMuc={item.ten_danh_muc}
                    className="h-5 w-5"
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {item.noi_dung || item.ten_danh_muc}
                    </p>
                    <span
                      className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${item.mau_sac || '#043947'}15`,
                        color: item.mau_sac || '#043947',
                      }}
                    >
                      {item.ten_danh_muc}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{new Date(item.ngay_giao_dich).toLocaleDateString('vi-VN')}</span>

                    {item.duong_dan_tep && (
                      <>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => onXemTep(item)}
                          className="inline-flex items-center gap-1 font-semibold text-[#043947] hover:underline"
                        >
                          <Paperclip className="h-3.5 w-3.5" />
                          <span>Xem {item.loai_tep === 'video' ? 'video' : 'hóa đơn'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 sm:justify-end sm:border-0 sm:pt-0">
                <span
                  className={`text-sm font-bold sm:text-base ${
                    laKhoanThu ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {laKhoanThu ? '+' : '-'}
                  {dinhDangTien(item.so_tien)}
                </span>

                {dangXemThungRac ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onKhoiPhuc(item)}
                      title="Khôi phục ghi chú"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Khôi phục</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onXoaVinhVien(item)}
                      title="Xóa vĩnh viễn"
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa cứng</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSua(item)}
                      title="Chỉnh sửa"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#043947]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onXoa(item)}
                      title="Xóa ghi chú"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {phanTrang && phanTrang.last_page > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
          <span>
            Trang <strong>{phanTrang.current_page}</strong> / {phanTrang.last_page} (
            {phanTrang.total} ghi chú)
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={phanTrang.current_page <= 1}
              onClick={() => onChuyenTrang(phanTrang.current_page - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={phanTrang.current_page >= phanTrang.last_page}
              onClick={() => onChuyenTrang(phanTrang.current_page + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}