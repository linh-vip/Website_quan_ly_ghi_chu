import { FolderKanban, Pencil, Trash2, RotateCcw } from 'lucide-react';
import { dinhDangTien } from '../thong-ke/TheTongQuanThuChi';
import IconDanhMuc from '../common/IconDanhMuc';

export default function DanhSachDanhMuc({
  danhSach = [],
  dangXemThungRac = false,
  onSua,
  onXoa,
  onKhoiPhuc,
  onXoaVinhVien,
  onThemMoi,
}) {
  if (danhSach.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-4 py-14 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <FolderKanban className="h-6 w-6" />
        </span>
        <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-100">
          {dangXemThungRac ? 'Thùng rác danh mục trống' : 'Không tìm thấy danh mục nào'}
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          {dangXemThungRac
            ? 'Các danh mục bạn đã chuyển vào thùng rác sẽ hiển thị tại đây.'
            : 'Bạn có thể thay đổi từ khóa tìm kiếm hoặc tạo danh mục mới phù hợp với nhu cầu chi tiêu.'}
        </p>
        {!dangXemThungRac && (
          <button
            type="button"
            onClick={onThemMoi}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
          >
            + Tạo danh mục đầu tiên
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {danhSach.map((dm) => {
        const laKhoanThu = dm.loai_giao_dich === 'thu';

        return (
          <div
            key={dm.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          >
            <div>
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                    style={{ backgroundColor: dm.mau_sac || '#043947' }}
                  >
                    <IconDanhMuc
                      bieuTuong={dm.bieu_tuong}
                      tenDanhMuc={dm.ten_danh_muc}
                      className="h-5 w-5"
                    />
                  </span>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                      {dm.ten_danh_muc}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          laKhoanThu
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {laKhoanThu ? 'Khoản thu' : 'Khoản chi'}
                      </span>
                    </div>
                  </div>
                </div>

                {dangXemThungRac ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onKhoiPhuc(dm)}
                      title="Khôi phục danh mục"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-emerald-50 p-1.5 text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 sm:min-h-0 sm:min-w-0"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onXoaVinhVien(dm)}
                      title="Xóa vĩnh viễn"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 sm:min-h-0 sm:min-w-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onSua(dm)}
                      title="Chỉnh sửa danh mục"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#043947] dark:hover:bg-slate-800 dark:hover:text-teal-300 sm:min-h-0 sm:min-w-0"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onXoa(dm)}
                      title="Xóa danh mục"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 sm:min-h-0 sm:min-w-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {dm.mo_ta && (
                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {dm.mo_ta}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-slate-800">
              <span className="text-slate-400 dark:text-slate-500">
                Đã dùng: <strong className="text-slate-700 dark:text-slate-200">{dm.so_ghi_chu}</strong> ghi chú
              </span>
              <span
                className={`font-bold tabular-nums ${
                  dm.tong_tien > 0
                    ? laKhoanThu
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {dinhDangTien(dm.tong_tien)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}