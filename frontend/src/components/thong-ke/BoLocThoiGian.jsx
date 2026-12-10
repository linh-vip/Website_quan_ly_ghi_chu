import { Calendar } from 'lucide-react';

const DANH_SACH_THANG = Array.from({ length: 12 }, (_, idx) => idx + 1);
const NAM_HIEN_TAI = new Date().getFullYear();
const DANH_SACH_NAM = Array.from({ length: 5 }, (_, idx) => NAM_HIEN_TAI - idx);

const TUY_CHON_LOAI = [
  { value: 'tat_ca', label: 'Tất cả' },
  { value: 'thu_nhap', label: 'Thu nhập' },
  { value: 'chi_tieu', label: 'Chi tiêu' },
];

export default function BoLocThoiGian({
  thang,
  nam,
  loaiGiaoDich = 'tat_ca',
  onThayDoi,
}) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-4">
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        {/* Chọn Tháng & Năm */}
        <div className="col-span-2 grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-2.5">
          <div className="hidden items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 sm:flex">
            <Calendar className="h-4 w-4 text-[#043947] dark:text-teal-400" />
            <span>Thời gian:</span>
          </div>

          <select
            aria-label="Chọn tháng"
            value={thang}
            onChange={(e) =>
              onThayDoi({ thang: Number(e.target.value), nam, loai_giao_dich: loaiGiaoDich })
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium text-slate-700 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-[40px] md:text-sm sm:w-auto"
          >
            {DANH_SACH_THANG.map((t) => (
              <option key={t} value={t} className="dark:bg-slate-800">
                Tháng {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Chọn năm"
            value={nam}
            onChange={(e) =>
              onThayDoi({ thang, nam: Number(e.target.value), loai_giao_dich: loaiGiaoDich })
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-medium text-slate-700 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-[40px] md:text-sm sm:w-auto"
          >
            {DANH_SACH_NAM.map((n) => (
              <option key={n} value={n} className="dark:bg-slate-800">
                Năm {n}
              </option>
            ))}
          </select>
        </div>

        {/* Bộ lọc nhanh loại giao dịch dạng segmented pills — cuộn ngang mượt trên màn hình nhỏ */}
        <div
          role="group"
          aria-label="Loại giao dịch"
          className="col-span-2 flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:inline-flex sm:w-auto"
        >
          {TUY_CHON_LOAI.map((opt) => {
            const dangChon = loaiGiaoDich === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onThayDoi({ thang, nam, loai_giao_dich: opt.value })
                }
                className={`min-h-[40px] flex-1 shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition md:min-h-[36px] md:text-sm sm:flex-none ${
                  dangChon
                    ? 'bg-white text-[#043947] shadow-xs dark:bg-slate-700 dark:text-teal-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
