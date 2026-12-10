import { Plus, Search, Trash2, ArrowLeft } from 'lucide-react';

export default function BoLocDanhMuc({
  boLoc,
  thongKe,
  soLuongThungRac = 0,
  onChange,
  onThemMoi,
}) {
  const dangXemThungRac = Boolean(boLoc.thung_rac);

  const tabs = [
    { key: 'tat_ca', label: 'Tất cả', count: thongKe?.tong_danh_muc ?? 0 },
    { key: 'chi', label: 'Khoản chi', count: thongKe?.so_danh_muc_chi ?? 0 },
    { key: 'thu', label: 'Khoản thu', count: thongKe?.so_danh_muc_thu ?? 0 },
  ];

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
            {dangXemThungRac ? 'Thùng rác danh mục' : 'Danh mục thu chi'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {dangXemThungRac
              ? 'Các danh mục đã xóa mềm — có thể khôi phục hoặc xóa vĩnh viễn'
              : 'Phân loại các nhóm thu nhập, chi tiêu và biểu tượng nhận diện cá nhân'}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => onChange({ ...boLoc, thung_rac: !dangXemThungRac })}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition md:min-h-0 md:text-sm ${
              dangXemThungRac
                ? 'border-[#043947] bg-[#043947] text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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
                  <span className="rounded-full bg-rose-100 px-1.5 py-0.2 text-[11px] font-bold text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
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
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#043947] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#032c37] md:min-h-0 md:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm danh mục</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
        {!dangXemThungRac ? (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:inline-flex">
            {tabs.map((tab) => {
              const dangChon = boLoc.loai === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onChange({ ...boLoc, loai: tab.key })}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition md:min-h-0 ${
                    dangChon
                      ? 'bg-[#043947] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      dangChon
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={boLoc.tu_khoa}
            onChange={(e) => onChange({ ...boLoc, tu_khoa: e.target.value })}
            placeholder="Tìm tên danh mục..."
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 md:min-h-0 md:text-sm"
          />
        </div>
      </div>
    </div>
  );
}