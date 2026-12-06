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
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-4 py-14 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <FolderKanban className="h-6 w-6" />
        </span>
        <h3 className="mt-3 text-sm font-bold text-slate-800">
          {dangXemThungRac ? 'Thùng rác danh mục trống' : 'Không tìm thấy danh mục nào'}
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          {dangXemThungRac
            ? 'Các danh mục bạn đã chuyển vào thùng rác sẽ hiển thị tại đây.'
            : 'Bạn có thể thay đổi từ khóa tìm kiếm hoặc tạo danh mục mới phù hợp với nhu cầu chi tiêu.'}
        </p>
        {!dangXemThungRac && (
          <button
            type="button"
            onClick={onThemMoi}
            className="mt-4 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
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
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition hover:border-slate-300"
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
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {dm.ten_danh_muc}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          laKhoanThu
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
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
                      className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onXoaVinhVien(dm)}
                      title="Xóa vĩnh viễn"
                      className="rounded-lg bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100"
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
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#043947]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onXoa(dm)}
                      title="Xóa danh mục"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {dm.mo_ta && (
                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {dm.mo_ta}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
              <span className="text-slate-400">
                Đã dùng: <strong className="text-slate-700">{dm.so_ghi_chu}</strong> ghi chú
              </span>
              <span
                className={`font-bold ${
                  dm.tong_tien > 0
                    ? laKhoanThu
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                    : 'text-slate-400'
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