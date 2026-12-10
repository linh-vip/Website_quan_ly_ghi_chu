import { useState, useEffect, useRef } from 'react';
import { Search, Pin, LayoutGrid, List, RotateCcw, X } from 'lucide-react';
import { BANG_MAU_THE_VAN_BAN } from './mauTheVanBan';

export default function BoLocGhiChuVanBan({
  boLoc,
  cheDoView,
  tongSo = 0,
  soDaGhim = 0,
  searchInputRef,
  onChange,
  onChangeView,
  onDatLai,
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
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [tuKhoaInput]);

  const coBoLoc =
    Boolean(tuKhoaInput.trim()) || Boolean(boLoc.mau_sac) || Boolean(boLoc.chi_ghim);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
            Ghi chú văn bản
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tongSo} ghi chú • {soDaGhim} đã ghim (tách biệt với ghi chú thu chi)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {coBoLoc && (
            <button
              type="button"
              onClick={() => {
                setTuKhoaInput('');
                onDatLai();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 md:min-h-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại</span>
            </button>
          )}

          {/* Bộ chuyển đổi Grid / List */}
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onChangeView('grid')}
              aria-label="Chế độ xem lưới"
              title="Dạng lưới (Grid)"
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition md:min-h-0 ${
                cheDoView === 'grid'
                  ? 'bg-[#043947] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lưới</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeView('list')}
              aria-label="Chế độ xem danh sách"
              title="Dạng danh sách (List)"
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition md:min-h-0 ${
                cheDoView === 'list'
                  ? 'bg-[#043947] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Danh sách</span>
            </button>
          </div>
        </div>
      </div>

      {/* Thanh tìm kiếm & Lọc màu + Ghim */}
      <div className="flex flex-col gap-3 pt-1 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={tuKhoaInput}
            onChange={(e) => setTuKhoaInput(e.target.value)}
            placeholder="Tìm theo tiêu đề, nội dung hoặc nhãn... (nhấn /)"
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-10 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 md:min-h-0 md:text-sm"
          />
          {tuKhoaInput && (
            <button
              type="button"
              onClick={() => setTuKhoaInput('')}
              aria-label="Xóa từ khóa"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:text-slate-600 md:h-6 md:w-6"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:overflow-visible">
          {/* Bộ lọc theo màu thẻ */}
          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() => onChange({ ...boLoc, mau_sac: '' })}
              className={`min-h-[32px] rounded-full px-2.5 py-0.5 text-xs font-semibold transition md:min-h-0 md:text-[11px] ${
                !boLoc.mau_sac
                  ? 'bg-[#043947] text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Tất cả
            </button>
            {BANG_MAU_THE_VAN_BAN.map((mau) => {
              const dangChon = boLoc.mau_sac === mau.key;
              return (
                <button
                  key={mau.key}
                  type="button"
                  title={`Lọc màu: ${mau.ten}`}
                  aria-label={`Lọc màu ${mau.ten}`}
                  onClick={() =>
                    onChange({
                      ...boLoc,
                      mau_sac: dangChon ? '' : mau.key,
                    })
                  }
                  className={`h-7 w-7 shrink-0 rounded-full border transition md:h-5 md:w-5 ${mau.cham} ${
                    dangChon
                      ? 'scale-105 ring-2 ring-[#043947] ring-offset-1 dark:ring-teal-400 dark:ring-offset-slate-900'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>

          {/* Nút lọc Chỉ xem ghi chú đã ghim */}
          <button
            type="button"
            onClick={() => onChange({ ...boLoc, chi_ghim: !boLoc.chi_ghim })}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition md:min-h-0 ${
              boLoc.chi_ghim
                ? 'border-[#043947] bg-[#043947] text-white shadow-2xs'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Pin className="h-3.5 w-3.5" />
            <span>Đã ghim</span>
          </button>
        </div>
      </div>
    </div>
  );
}
