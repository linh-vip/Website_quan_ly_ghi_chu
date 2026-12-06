import { X, ExternalLink } from 'lucide-react';
import { dinhDangTien } from '../thong-ke/TheTongQuanThuChi';

export default function ModalXemTep({ ghiChu, onDong }) {
  if (!ghiChu || !ghiChu.duong_dan_tep) return null;

  const laVideo = ghiChu.loai_tep === 'video';
  const laKhoanThu = ghiChu.loai_giao_dich === 'thu';

  return (
    <div
      onClick={onDong}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {ghiChu.noi_dung || ghiChu.ten_danh_muc}
            </p>
            <p className="text-xs text-slate-500">
              {ghiChu.ten_danh_muc} •{' '}
              <span className={laKhoanThu ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-600'}>
                {laKhoanThu ? '+' : '-'}
                {dinhDangTien(ghiChu.so_tien)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={ghiChu.duong_dan_tep}
              target="_blank"
              rel="noreferrer"
              title="Mở tab mới"
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onDong}
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex max-h-[75vh] items-center justify-center bg-slate-950 p-3">
          {laVideo ? (
            <video
              src={ghiChu.duong_dan_tep}
              controls
              autoPlay
              className="max-h-[70vh] w-full rounded-xl object-contain"
            />
          ) : (
            <img
              src={ghiChu.duong_dan_tep}
              alt={ghiChu.noi_dung || 'Hóa đơn đính kèm'}
              loading="lazy"
              decoding="async"
              className="max-h-[70vh] w-auto rounded-xl object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}