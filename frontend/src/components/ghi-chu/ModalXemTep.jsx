import { useState, useEffect, useRef } from 'react';
import {
  X,
  ExternalLink,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
  File,
} from 'lucide-react';
import { dinhDangTien } from '../thong-ke/TheTongQuanThuChi';
import { useModalBehavior } from '../../hooks/useModalBehavior';

const DINH_DANG_ANH = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
const DINH_DANG_VIDEO = new Set(['mp4', 'mov', 'webm', 'ogg']);

function layPhanMoRongTep(url = '') {
  const sach = String(url).split(/[?#]/)[0];
  const tenTep = sach.split('/').pop() || '';
  const viTriCham = tenTep.lastIndexOf('.');
  if (viTriCham < 0) return { tenTep, ext: '' };
  return {
    tenTep,
    ext: tenTep.slice(viTriCham + 1).toLowerCase(),
  };
}

export default function ModalXemTep({ ghiChu, onDong }) {
  const [tiLeZoom, setTiLeZoom] = useState(100);
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: Boolean(ghiChu && ghiChu.duong_dan_tep),
    onClose: onDong,
    containerRef: modalRef,
    autoFocus: false,
  });

  useEffect(() => {
    setTiLeZoom(100);
  }, [ghiChu?.id, ghiChu?.duong_dan_tep]);

  if (!ghiChu || !ghiChu.duong_dan_tep) return null;

  const { tenTep, ext } = layPhanMoRongTep(ghiChu.duong_dan_tep);
  const laVideo = ghiChu.loai_tep === 'video' || DINH_DANG_VIDEO.has(ext);
  const laPdf = ext === 'pdf';
  const laAnh =
    !laVideo &&
    !laPdf &&
    (DINH_DANG_ANH.has(ext) || (!ext && ghiChu.loai_tep !== 'tai_lieu'));
  const laKhoanThu = ghiChu.loai_giao_dich === 'thu';

  const thuNho = () => setTiLeZoom((prev) => Math.max(50, prev - 25));
  const phongTo = () => setTiLeZoom((prev) => Math.min(250, prev + 25));
  const datLaiZoom = () => setTiLeZoom(100);

  return (
    <div
      onClick={onDong}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
              {ghiChu.noi_dung || ghiChu.ten_danh_muc}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ghiChu.ten_danh_muc} •{' '}
              <span className={laKhoanThu ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold text-rose-600 dark:text-rose-400'}>
                {laKhoanThu ? '+' : '-'}
                {dinhDangTien(ghiChu.so_tien)}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {laAnh && (
              <div className="mr-1 hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-1.5 py-1 dark:border-slate-700 dark:bg-slate-800 sm:inline-flex">
                <button
                  type="button"
                  onClick={thuNho}
                  disabled={tiLeZoom <= 50}
                  title="Thu nhỏ"
                  className="rounded-full p-1 text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={datLaiZoom}
                  title="Đặt lại kích thước gốc (100%)"
                  className="min-w-[44px] rounded-full px-1.5 py-0.5 text-[11px] font-bold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {tiLeZoom}%
                </button>
                <button
                  type="button"
                  onClick={phongTo}
                  disabled={tiLeZoom >= 250}
                  title="Phóng to"
                  className="rounded-full p-1 text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <a
              href={ghiChu.duong_dan_tep}
              download={tenTep || true}
              target="_blank"
              rel="noreferrer"
              title="Tải xuống"
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Download className="h-4 w-4" />
            </a>
            <a
              href={ghiChu.duong_dan_tep}
              target="_blank"
              rel="noreferrer"
              title="Mở tab mới"
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onDong}
              aria-label="Đóng"
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Thanh công cụ zoom trên mobile cho ảnh */}
        {laAnh && (
          <div className="flex items-center justify-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 dark:border-slate-800 dark:bg-slate-900/90 sm:hidden">
            <button
              type="button"
              onClick={thuNho}
              disabled={tiLeZoom <= 50}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ZoomOut className="h-3.5 w-3.5" />
              <span>-</span>
            </button>
            <button
              type="button"
              onClick={datLaiZoom}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{tiLeZoom}%</span>
            </button>
            <button
              type="button"
              onClick={phongTo}
              disabled={tiLeZoom >= 250}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              <span>+</span>
            </button>
          </div>
        )}

        <div
          className={`max-h-[75vh] overflow-auto p-3 ${
            laAnh || laVideo
              ? 'flex items-center justify-center bg-slate-950'
              : 'bg-slate-50 dark:bg-slate-950'
          }`}
        >
          {laVideo ? (
            <video
              src={ghiChu.duong_dan_tep}
              controls
              autoPlay
              className="max-h-[70vh] w-full rounded-xl object-contain"
            />
          ) : laAnh ? (
            <img
              src={ghiChu.duong_dan_tep}
              alt={ghiChu.noi_dung || 'Hóa đơn đính kèm'}
              loading="lazy"
              decoding="async"
              style={
                tiLeZoom === 100
                  ? undefined
                  : { width: `${tiLeZoom}%`, maxWidth: 'none' }
              }
              className={
                tiLeZoom === 100
                  ? 'max-h-[70vh] w-auto rounded-xl object-contain transition-all'
                  : 'h-auto rounded-xl object-contain transition-all'
              }
            />
          ) : laPdf ? (
            <div className="space-y-3">
              <iframe
                src={ghiChu.duong_dan_tep}
                title={tenTep || 'Tài liệu PDF đính kèm'}
                className="h-[65vh] w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700"
              />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <a
                  href={ghiChu.duong_dan_tep}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Mở tab mới</span>
                </a>
                <a
                  href={ghiChu.duong_dan_tep}
                  download={tenTep || 'tai-lieu.pdf'}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#043947] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải xuống PDF</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#043947]/10 text-[#043947] dark:bg-teal-900/40 dark:text-teal-300">
                {ext ? <FileText className="h-7 w-7" /> : <File className="h-7 w-7" />}
              </span>
              <p className="mt-3 max-w-full truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                {tenTep || 'Tệp đính kèm'}
              </p>
              <span className="mt-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {ext ? `Định dạng .${ext}` : 'Tệp đính kèm'}
              </span>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Trình duyệt không hỗ trợ xem trực tiếp định dạng tệp này. Bạn có thể tải xuống để mở trên thiết bị.
              </p>
              <a
                href={ghiChu.duong_dan_tep}
                download={tenTep || true}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
              >
                <Download className="h-4 w-4" />
                <span>Tải xuống tệp</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
