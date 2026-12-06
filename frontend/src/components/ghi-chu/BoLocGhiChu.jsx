import { Plus, Search, Calendar, Filter, X, Trash2, ArrowLeft } from 'lucide-react';

export default function BoLocGhiChu({
  boLoc,
  danhMucList = [],
  soLuongThungRac = 0,
  onChange,
  onThemMoi,
}) {
  const namHienTai = new Date().getFullYear();
  const danhSachNam = [];
  for (let y = namHienTai - 3; y <= namHienTai + 1; y++) {
    danhSachNam.push(y);
  }

  const dangXemThungRac = Boolean(boLoc.thung_rac);

  const coBoLocPhu =
    boLoc.loai !== 'tat_ca' ||
    Boolean(boLoc.danh_muc_id) ||
    Boolean(boLoc.tu_khoa.trim()) ||
    Boolean(boLoc.ngay);

  const datLaiBoLoc = () => {
    const now = new Date();
    onChange({
      thang: now.getMonth() + 1,
      nam: now.getFullYear(),
      ngay: '',
      loai: 'tat_ca',
      danh_muc_id: '',
      tu_khoa: '',
      thung_rac: false,
      page: 1,
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      {/* Hàng trên: Tiêu đề & Nút Thùng rác + Thêm ghi chú */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">
            {dangXemThungRac ? 'Thùng rác ghi chú' : 'Ghi chú thu chi'}
          </h1>
          <p className="text-xs text-slate-500">
            {dangXemThungRac
              ? 'Các ghi chú đã xóa mềm — có thể khôi phục hoặc xóa vĩnh viễn'
              : 'Quản lý các khoản thu nhập, chi tiêu và hóa đơn đính kèm'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChange({ ...boLoc, thung_rac: !dangXemThungRac, ngay: '', page: 1 })
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              dangXemThungRac
                ? 'border-[#043947] bg-[#043947] text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {dangXemThungRac ? (
              <>
                <ArrowLeft className="h-4 w-4" />
                <span>Quay lại danh sách</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 text-rose-500" />
                <span>Thùng rác</span>
                {soLuongThungRac > 0 && (
                  <span className="rounded-full bg-rose-100 px-1.5 py-0.2 text-[11px] font-bold text-rose-700">
                    {soLuongThungRac}
                  </span>
                )}
              </>
            )}
          </button>

          {!dangXemThungRac && (
            <button
              type="button"
              onClick={onThemMoi}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#043947] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#032c37] sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm ghi chú</span>
            </button>
          )}
        </div>
      </div>

      {/* Hàng dưới: Bộ lọc */}
      <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative sm:col-span-2 lg:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={boLoc.tu_khoa}
            onChange={(e) => onChange({ ...boLoc, tu_khoa: e.target.value, page: 1 })}
            placeholder="Tìm nội dung hoặc danh mục..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        {!dangXemThungRac && (
          <div className="flex items-center justify-between gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 lg:col-span-3">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 shrink-0 text-[#043947]" />
              <select
                aria-label="Lọc theo tháng"
                value={boLoc.thang}
                onChange={(e) =>
                  onChange({ ...boLoc, thang: Number(e.target.value), ngay: '', page: 1 })
                }
                className="min-w-[84px] bg-transparent text-xs font-semibold text-slate-700 focus:outline-none sm:text-sm"
              >
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-slate-300">/</span>

            <select
              aria-label="Lọc theo năm"
              value={boLoc.nam}
              onChange={(e) =>
                onChange({ ...boLoc, nam: Number(e.target.value), ngay: '', page: 1 })
              }
              className="min-w-[62px] bg-transparent text-xs font-semibold text-slate-700 focus:outline-none sm:text-sm"
            >
              {danhSachNam.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        <div
          className={`flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 ${
            dangXemThungRac ? 'lg:col-span-4' : 'lg:col-span-2'
          }`}
        >
          <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <select
            aria-label="Loại giao dịch"
            value={boLoc.loai}
            onChange={(e) => onChange({ ...boLoc, loai: e.target.value, page: 1 })}
            className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-none sm:text-sm"
          >
            <option value="tat_ca">Tất cả loại</option>
            <option value="chi">Khoản chi</option>
            <option value="thu">Khoản thu</option>
          </select>
        </div>

        <div
          className={`flex items-center gap-2 ${
            dangXemThungRac ? 'lg:col-span-4' : 'lg:col-span-3'
          }`}
        >
          <select
            aria-label="Lọc theo danh mục"
            value={boLoc.danh_muc_id}
            onChange={(e) => onChange({ ...boLoc, danh_muc_id: e.target.value, page: 1 })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#043947] focus:bg-white focus:outline-none sm:text-sm"
          >
            <option value="">Tất cả danh mục</option>
            {danhMucList.map((dm) => (
              <option key={dm.id} value={dm.id}>
                {dm.ten_danh_muc}
              </option>
            ))}
          </select>

          {coBoLocPhu && !dangXemThungRac && (
            <button
              type="button"
              onClick={datLaiBoLoc}
              title="Xóa bộ lọc"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}