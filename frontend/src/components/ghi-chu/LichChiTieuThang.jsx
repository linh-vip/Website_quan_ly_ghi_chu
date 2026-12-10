import { useMemo, useState } from 'react';
import { CalendarDays, RotateCcw } from 'lucide-react';
import { dinhDangTien } from '../thong-ke/TheTongQuanThuChi';

const THU_TRONG_TUAN = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const BO_LOC_MAC_DINH = {
  cheDo: 'thang',
  ngay: '',
  tuNgay: '',
  denNgay: '',
  cacNgay: [],
};

function dinhDangNgayISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dinhDangNgayNgan(iso) {
  if (!iso) return '';
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

function rutGonTien(soTien = 0) {
  const giaTri = Math.round(Number(soTien) || 0);
  if (giaTri <= 0) return '';
  if (giaTri >= 1_000_000) return `${(giaTri / 1_000_000).toFixed(1).replace(/\.0$/, '')}tr`;
  if (giaTri >= 1_000) return `${Math.round(giaTri / 1_000)}k`;
  return `${giaTri}đ`;
}

export default function LichChiTieuThang({
  thang,
  nam,
  thongKeNgay = {},
  duLieuNgay,
  ngayChon = '',
  boLocNgay,
  onChonNgay,
  onThayDoiBoLoc,
}) {
  const [cheDoChon, setCheDoChon] = useState('mot_ngay');
  const [homNay] = useState(() => dinhDangNgayISO(new Date()));
  const duLieu = duLieuNgay || thongKeNgay;
  const boLoc = useMemo(
    () =>
      boLocNgay || {
        ...BO_LOC_MAC_DINH,
        cheDo: ngayChon ? 'mot_ngay' : 'thang',
        ngay: ngayChon,
      },
    [boLocNgay, ngayChon]
  );

  const danhSachO = useMemo(() => {
    const ngayDauThang = new Date(nam, thang - 1, 1);
    const viTriBatDau = (ngayDauThang.getDay() + 6) % 7;
    const soNgayTrongThang = new Date(nam, thang, 0).getDate();
    const cells = Array.from({ length: viTriBatDau }, () => null);
    for (let ngay = 1; ngay <= soNgayTrongThang; ngay++) {
      const iso = `${nam}-${String(thang).padStart(2, '0')}-${String(ngay).padStart(2, '0')}`;
      cells.push({ ngay, iso });
    }
    return cells;
  }, [thang, nam]);

  const thayDoiBoLoc = (boLocMoi) => {
    if (onThayDoiBoLoc) onThayDoiBoLoc(boLocMoi);
    else if (boLocMoi.cheDo === 'mot_ngay') onChonNgay?.(boLocMoi.ngay);
    else onChonNgay?.('');
  };

  const datLaiCaThang = () => {
    setCheDoChon('mot_ngay');
    thayDoiBoLoc({ ...BO_LOC_MAC_DINH });
  };

  const doiCheDo = (cheDoMoi) => {
    setCheDoChon(cheDoMoi);
    thayDoiBoLoc({ ...BO_LOC_MAC_DINH });
  };

  const chonTuanNay = () => {
    setCheDoChon('khoang_ngay');
    const now = new Date();
    const thuHienTai = (now.getDay() + 6) % 7;
    const dauTuan = new Date(now);
    dauTuan.setDate(now.getDate() - thuHienTai);
    const cuoiTuan = new Date(dauTuan);
    cuoiTuan.setDate(dauTuan.getDate() + 6);
    thayDoiBoLoc({
      cheDo: 'khoang_ngay',
      ngay: '',
      tuNgay: dinhDangNgayISO(dauTuan),
      denNgay: dinhDangNgayISO(cuoiTuan),
      cacNgay: [],
    });
  };

  const chon3NgayGanNhat = () => {
    setCheDoChon('khoang_ngay');
    const den = new Date();
    const tu = new Date();
    tu.setDate(den.getDate() - 2);
    thayDoiBoLoc({
      cheDo: 'khoang_ngay',
      ngay: '',
      tuNgay: dinhDangNgayISO(tu),
      denNgay: dinhDangNgayISO(den),
      cacNgay: [],
    });
  };

  const xuLyChamNgay = (iso) => {
    if (cheDoChon === 'mot_ngay') {
      if (boLoc.cheDo === 'mot_ngay' && boLoc.ngay === iso) datLaiCaThang();
      else thayDoiBoLoc({ cheDo: 'mot_ngay', ngay: iso, tuNgay: '', denNgay: '', cacNgay: [] });
    } else if (cheDoChon === 'khoang_ngay') {
      if (!boLoc.tuNgay || (boLoc.tuNgay && boLoc.denNgay)) {
        thayDoiBoLoc({ cheDo: 'khoang_ngay', ngay: '', tuNgay: iso, denNgay: '', cacNgay: [] });
      } else {
        const [batDau, ketThuc] = iso < boLoc.tuNgay ? [iso, boLoc.tuNgay] : [boLoc.tuNgay, iso];
        thayDoiBoLoc({ cheDo: 'khoang_ngay', ngay: '', tuNgay: batDau, denNgay: ketThuc, cacNgay: [] });
      }
    } else {
      const cu = boLoc.cacNgay || [];
      const moi = cu.includes(iso) ? cu.filter((d) => d !== iso) : [...cu, iso].sort();
      if (moi.length === 0) datLaiCaThang();
      else thayDoiBoLoc({ cheDo: 'nhieu_ngay', ngay: '', tuNgay: '', denNgay: '', cacNgay: moi });
    }
  };

  const thongKeVungChon = useMemo(() => {
    let ngayHopLe = [];
    if (boLoc.cheDo === 'mot_ngay' && boLoc.ngay) ngayHopLe = [boLoc.ngay];
    if (boLoc.cheDo === 'khoang_ngay' && boLoc.tuNgay) {
      const den = boLoc.denNgay || boLoc.tuNgay;
      ngayHopLe = danhSachO
        .filter((o) => o && o.iso >= boLoc.tuNgay && o.iso <= den)
        .map((o) => o.iso);
    }
    if (boLoc.cheDo === 'nhieu_ngay') ngayHopLe = boLoc.cacNgay || [];
    if (ngayHopLe.length === 0) return null;

    let thu = 0;
    let chi = 0;
    ngayHopLe.forEach((iso) => {
      thu += Number(duLieu[iso]?.tong_thu || 0);
      chi += Number(duLieu[iso]?.tong_chi || 0);
    });
    return { soNgay: ngayHopLe.length, thu, chi, chenhLech: thu - chi };
  }, [boLoc, danhSachO, duLieu]);

  const trangThaiO = (iso) => {
    if (boLoc.cheDo === 'mot_ngay') return boLoc.ngay === iso ? 'selected' : 'normal';
    if (boLoc.cheDo === 'nhieu_ngay') return boLoc.cacNgay?.includes(iso) ? 'selected' : 'normal';
    if (boLoc.cheDo === 'khoang_ngay' && boLoc.tuNgay) {
      const den = boLoc.denNgay || boLoc.tuNgay;
      if (iso === boLoc.tuNgay || iso === den) return 'selected';
      if (iso > boLoc.tuNgay && iso < den) return 'in-range';
    }
    return 'normal';
  };

  const huongDan = cheDoChon === 'khoang_ngay'
    ? (boLoc.tuNgay && !boLoc.denNgay
      ? `Từ ${dinhDangNgayNgan(boLoc.tuNgay)} — chạm ngày kết thúc`
      : boLoc.tuNgay
        ? `Đang tính từ ${dinhDangNgayNgan(boLoc.tuNgay)} đến ${dinhDangNgayNgan(boLoc.denNgay)}`
        : 'Chạm ngày bắt đầu và ngày kết thúc để tính tổng')
    : cheDoChon === 'nhieu_ngay'
      ? 'Chạm từng ngày muốn cộng dồn số tiền'
      : 'Chạm vào ngày để xem ghi chú ngày đó';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-4">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex min-w-0 items-start gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#043947]/10 text-[#043947] dark:bg-teal-900/40 dark:text-teal-300">
            <CalendarDays className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Lịch chi tiêu Tháng {thang}/{nam}</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{huongDan}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={datLaiCaThang}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-[#043947] transition hover:bg-slate-200 dark:bg-slate-800 dark:text-teal-300 dark:hover:bg-slate-700 sm:min-h-0"
        >
          <RotateCcw className="h-3 w-3" /> Cả tháng
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {[
          ['mot_ngay', '1 ngày'],
          ['khoang_ngay', 'Khoảng ngày'],
          ['nhieu_ngay', 'Chọn lẻ'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => doiCheDo(id)}
            className={`min-h-[38px] rounded-lg py-1.5 text-xs font-semibold transition sm:min-h-0 ${
              cheDoChon === id
                ? 'bg-white text-[#043947] shadow-xs dark:bg-slate-700 dark:text-teal-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">Chọn nhanh:</span>
        <button
          type="button"
          onClick={chonTuanNay}
          className="min-h-[36px] shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:min-h-0"
        >
          Tuần này
        </button>
        <button
          type="button"
          onClick={chon3NgayGanNhat}
          className="min-h-[36px] shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:min-h-0"
        >
          3 ngày gần nhất
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center">
        {THU_TRONG_TUAN.map((thu, idx) => (
          <div key={thu} className={`py-1 text-[11px] font-bold ${idx >= 5 ? 'text-rose-500' : 'text-slate-400 dark:text-slate-500'}`}>{thu}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-0.5 sm:gap-1">
        {danhSachO.map((cell, index) => {
          if (!cell) return <div key={`empty-${index}`} className="h-12 sm:h-14" />;
          const thongKe = duLieu[cell.iso];
          const tongChi = Number(thongKe?.tong_chi || 0);
          const tongThu = Number(thongKe?.tong_thu || 0);
          const trangThai = trangThaiO(cell.iso);
          const laHomNay = cell.iso === homNay;
          const tooltip = [`Ngày ${cell.ngay}/${thang}/${nam}`, tongChi > 0 ? `Chi: -${dinhDangTien(tongChi)}` : null, tongThu > 0 ? `Thu: +${dinhDangTien(tongThu)}` : null].filter(Boolean).join(' | ');
          const style = trangThai === 'selected'
            ? 'border-[#043947] bg-[#043947] text-white dark:border-teal-500 dark:bg-teal-700'
            : trangThai === 'in-range'
              ? 'border-[#043947]/25 bg-[#043947]/10 text-[#043947] dark:border-teal-500/40 dark:bg-teal-950/60 dark:text-teal-200'
              : tongChi > 0
                ? 'border-rose-100 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/20'
                : 'border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800';

          return (
            <button
              key={cell.iso}
              type="button"
              title={tooltip}
              onClick={() => xuLyChamNgay(cell.iso)}
              className={`flex min-h-[48px] min-w-0 flex-col items-center justify-between overflow-hidden rounded-xl border px-0.5 py-1 transition sm:h-14 sm:p-1.5 ${style}`}
            >
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${trangThai === 'selected' ? 'bg-white/20 text-white' : laHomNay ? 'bg-[#043947] text-white dark:bg-teal-600' : 'text-slate-700 dark:text-slate-200'}`}>{cell.ngay}</span>
              {tongChi > 0 ? (
                <span className={`max-w-full truncate text-[9px] font-bold leading-none sm:text-[10px] ${trangThai === 'selected' ? 'text-rose-200' : 'text-rose-600 dark:text-rose-400'}`}>
                  -{rutGonTien(tongChi)}
                </span>
              ) : tongThu > 0 ? (
                <span className={`max-w-full truncate text-[9px] font-bold leading-none sm:text-[10px] ${trangThai === 'selected' ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  +{rutGonTien(tongThu)}
                </span>
              ) : (
                <span className="text-[9px] leading-none text-transparent sm:text-[10px]">-</span>
              )}
            </button>
          );
        })}
      </div>

      {thongKeVungChon && (
        <div className="mt-4 rounded-2xl border border-[#043947]/15 bg-[#043947]/[0.04] p-3 dark:border-teal-800/40 dark:bg-teal-950/25">
          <div className="flex items-center justify-between text-xs font-bold text-[#043947] dark:text-teal-300">
            <span>Tổng kết {thongKeVungChon.soNgay} ngày đã chọn</span>
            <button type="button" onClick={datLaiCaThang} className="min-h-[32px] px-1 text-[11px] text-slate-500 underline dark:text-slate-400">Bỏ chọn</button>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 dark:bg-slate-800 sm:block">
              <div className="text-[10px] text-slate-400">Thu</div>
              <div className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">+{dinhDangTien(thongKeVungChon.thu)}</div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 dark:bg-slate-800 sm:block">
              <div className="text-[10px] text-slate-400">Chi</div>
              <div className="font-bold tabular-nums text-rose-600 dark:text-rose-400">-{dinhDangTien(thongKeVungChon.chi)}</div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 dark:bg-slate-800 sm:block">
              <div className="text-[10px] text-slate-400">Chênh lệch</div>
              <div className="font-bold tabular-nums text-slate-900 dark:text-slate-100">{thongKeVungChon.chenhLech >= 0 ? '+' : '-'}{dinhDangTien(thongKeVungChon.chenhLech)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
