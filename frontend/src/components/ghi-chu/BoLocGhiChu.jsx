import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Calendar,
  Filter,
  RotateCcw,
  Trash2,
  ArrowLeft,
  Download,
  Loader2,
} from 'lucide-react';

export default function BoLocGhiChu({
  boLoc,
  danhMucList = [],
  soLuongThungRac = 0,
  coBoLocKhacMacDinh = false,
  dangXuatCsv = false,
  searchInputRef,
  onChange,
  onDatLai,
  onXuatCsv,
  onThemMoi,
}) {
  const [tuKhoaInput, setTuKhoaInput] = useState(boLoc.tu_khoa || '');
  const boLocMoiNhatRef = useRef(boLoc);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    boLocMoiNhatRef.current = boLoc;
    onChangeRef.current = onChange;
  }, [boLoc, onChange]);

  useEffect(() => {
    setTuKhoaInput(boLoc.tu_khoa || '');
  }, [boLoc.tu_khoa]);

  // Debounce ~350ms trước khi cập nhật URL param tu_khoa
  useEffect(() => {
    if (tuKhoaInput === (boLocMoiNhatRef.current.tu_khoa || '')) return;

    const timer = setTimeout(() => {
      onChangeRef.current({
        ...boLocMoiNhatRef.current,
        tu_khoa: tuKhoaInput,
        page: 1,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [tuKhoaInput]);

  const [ngayHienTai] = useState(() => new Date());
  const namHienTai = ngayHienTai.getFullYear();
  const thangHienTai = ngayHienTai.getMonth() + 1;
  const danhSachNam = [];
  for (let y = namHienTai - 3; y <= namHienTai + 1; y++) {
    danhSachNam.push(y);
  }

  const dangXemThungRac = Boolean(boLoc.thung_rac);

  const coBoLocPhu =
    coBoLocKhacMacDinh ||
    boLoc.thang !== thangHienTai ||
    boLoc.nam !== namHienTai ||
    boLoc.loai !== 'tat_ca' ||
    Boolean(boLoc.danh_muc_id) ||
    Boolean(tuKhoaInput.trim());

  const xuLyDatLaiBoLoc = () => {
    setTuKhoaInput('');
    if (onDatLai) {
      onDatLai();
      return;
    }
    onChange({
      thang: thangHienTai,
      nam: namHienTai,
      loai: 'tat_ca',
      danh_muc_id: '',
      tu_khoa: '',
      thung_rac: false,
      page: 1,
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
      {/* Hàng trên: Tiêu đề & Nút Thùng rác + Thêm ghi chú */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
            {dangXemThungRac ? 'Thùng rác ghi chú' : 'Ghi chú thu chi'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {dangXemThungRac
              ? 'Các ghi chú đã xóa mềm — có thể khôi phục hoặc xóa vĩnh viễn'
              : 'Quản lý các khoản thu nhập, chi tiêu và hóa đơn đính kèm'}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
          {coBoLocPhu && !dangXemThungRac && (
            <button
              type="button"
              onClick={xuLyDatLaiBoLoc}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 md:min-h-0 md:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại bộ lọc</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onChange({ ...boLoc, thung_rac: !dangXemThungRac, page: 1 })
            }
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

          {!dangXemThungRac && onXuatCsv && (
            <button
              type="button"
              disabled={dangXuatCsv}
              onClick={onXuatCsv}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 md:min-h-0 md:text-sm"
            >
              {dangXuatCsv ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 text-[#043947] dark:text-teal-400" />
              )}
              <span>Xuất CSV</span>
            </button>
          )}

          {!dangXemThungRac && (
            <button
              type="button"
              onClick={onThemMoi}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#043947] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#032c37] md:min-h-0 md:text-sm"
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
            ref={searchInputRef}
            type="text"
            value={tuKhoaInput}
            onChange={(e) => setTuKhoaInput(e.target.value)}
            placeholder="Tìm nội dung hoặc danh mục... (nhấn /)"
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 md:min-h-0 md:text-sm"
          />
        </div>

        {!dangXemThungRac && (
          <div className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/80 md:min-h-0 lg:col-span-3">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 shrink-0 text-[#043947] dark:text-teal-400" />
              <select
                aria-label="Lọc theo tháng"
                value={boLoc.thang}
                onChange={(e) =>
                  onChange({ ...boLoc, thang: Number(e.target.value), page: 1 })
                }
                className="min-w-[84px] bg-transparent text-base font-semibold text-slate-700 focus:outline-none dark:text-slate-100 md:text-sm"
              >
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                  <option key={m} value={m} className="dark:bg-slate-800">
                    Tháng {m}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-slate-300 dark:text-slate-600">/</span>

            <select
              aria-label="Lọc theo năm"
              value={boLoc.nam}
              onChange={(e) =>
                onChange({ ...boLoc, nam: Number(e.target.value), page: 1 })
              }
              className="min-w-[62px] bg-transparent text-base font-semibold text-slate-700 focus:outline-none dark:text-slate-100 md:text-sm"
            >
              {danhSachNam.map((y) => (
                <option key={y} value={y} className="dark:bg-slate-800">
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        <div
          className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/80 md:min-h-0 ${
            dangXemThungRac ? 'lg:col-span-4' : 'lg:col-span-2'
          }`}
        >
          <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <select
            aria-label="Loại giao dịch"
            value={boLoc.loai}
            onChange={(e) => onChange({ ...boLoc, loai: e.target.value, page: 1 })}
            className="w-full bg-transparent text-base font-semibold text-slate-700 focus:outline-none dark:text-slate-100 md:text-sm"
          >
            <option value="tat_ca" className="dark:bg-slate-800">Tất cả loại</option>
            <option value="chi" className="dark:bg-slate-800">Khoản chi</option>
            <option value="thu" className="dark:bg-slate-800">Khoản thu</option>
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
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-base font-semibold text-slate-700 focus:border-[#043947] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800 md:min-h-0 md:text-sm"
          >
            <option value="" className="dark:bg-slate-800">Tất cả danh mục</option>
            {danhMucList.map((dm) => (
              <option key={dm.id} value={dm.id} className="dark:bg-slate-800">
                {dm.ten_danh_muc}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
