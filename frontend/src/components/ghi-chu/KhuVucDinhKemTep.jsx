import { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, Image as ImageIcon, Film, FileText, Loader2 } from 'lucide-react';
import { compressImage } from '../../utils/compressImage';

function dinhDangDungLuong(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function KhuVucDinhKemTep({
  ghiChuSua,
  tepMoi,
  xoaTepCu,
  dangNenAnh = false,
  onChonTepMoi,
  onGoTepMoi,
  onXoaTepCu,
  onDangNenAnhChange,
}) {
  const inputTepRef = useRef(null);
  const [xemTruocTepMoi, setXemTruocTepMoi] = useState(null);
  const [xemTruocTamThoi, setXemTruocTamThoi] = useState(null);
  const [thongTinNen, setThongTinNen] = useState(null);

  useEffect(() => {
    if (!tepMoi) {
      setXemTruocTepMoi(null);
      setThongTinNen(null);
      if (inputTepRef.current) {
        inputTepRef.current.value = '';
      }
      return;
    }

    const url = URL.createObjectURL(tepMoi);
    setXemTruocTepMoi({
      url,
      laVideo: tepMoi.type?.startsWith('video/'),
      laPdf: tepMoi.type === 'application/pdf' || tepMoi.name?.toLowerCase().endsWith('.pdf'),
      laAnh: tepMoi.type?.startsWith('image/'),
      ten: tepMoi.name,
      dungLuong: tepMoi.size,
    });

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [tepMoi]);

  useEffect(() => {
    return () => {
      if (xemTruocTamThoi?.url) {
        URL.revokeObjectURL(xemTruocTamThoi.url);
      }
    };
  }, [xemTruocTamThoi]);

  const chonTep = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const laAnh = file.type?.startsWith('image/');
    let tempUrl = null;
    if (laAnh) {
      tempUrl = URL.createObjectURL(file);
      setXemTruocTamThoi({ url: tempUrl, ten: file.name });
    }

    onDangNenAnhChange(true);
    try {
      const processedFile = laAnh ? await compressImage(file) : file;
      setThongTinNen(
        laAnh
          ? {
              dungLuongGoc: file.size,
              dungLuongSauNen: processedFile.size,
            }
          : null
      );
      onChonTepMoi(processedFile);
    } finally {
      setXemTruocTamThoi(null);
      if (tempUrl) URL.revokeObjectURL(tempUrl);
      onDangNenAnhChange(false);
    }
  };

  const dangCoTepCu =
    Boolean(ghiChuSua?.duong_dan_tep) && !xoaTepCu && !xemTruocTepMoi && !xemTruocTamThoi;

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
        Ảnh / Video hóa đơn (tối đa 20MB)
      </label>

      {xemTruocTamThoi && dangNenAnh ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
          <img
            src={xemTruocTamThoi.url}
            alt="Đang nén ảnh"
            className="max-h-44 w-full rounded-xl object-contain opacity-45"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-900/20 backdrop-blur-[1px]">
            <Loader2 className="h-6 w-6 animate-spin text-white drop-shadow" />
            <span className="rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
              Đang nén ảnh tối ưu...
            </span>
          </div>
        </div>
      ) : xemTruocTepMoi ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
          {xemTruocTepMoi.laVideo ? (
            <video
              src={xemTruocTepMoi.url}
              controls
              className="max-h-44 w-full rounded-xl object-contain"
            />
          ) : xemTruocTepMoi.laPdf ? (
            <div className="flex items-center gap-3 rounded-xl bg-white p-3 dark:bg-slate-900">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{xemTruocTepMoi.ten}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Tài liệu PDF đính kèm</p>
              </div>
            </div>
          ) : (
            <img
              src={xemTruocTepMoi.url}
              alt="Xem trước tệp đính kèm"
              className="max-h-44 w-full rounded-xl object-contain"
            />
          )}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onGoTepMoi}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Gỡ tệp vừa chọn</span>
            </button>

            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {thongTinNen ? (
                <>
                  Sau nén:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {dinhDangDungLuong(thongTinNen.dungLuongSauNen)}
                  </strong>
                  {thongTinNen.dungLuongGoc > thongTinNen.dungLuongSauNen && (
                    <span className="text-slate-400 dark:text-slate-500">
                      {' '}
                      (gốc {dinhDangDungLuong(thongTinNen.dungLuongGoc)})
                    </span>
                  )}
                </>
              ) : (
                <>Dung lượng: {dinhDangDungLuong(xemTruocTepMoi.dungLuong)}</>
              )}
            </span>
          </div>
        </div>
      ) : dangCoTepCu ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
          {ghiChuSua.loai_tep === 'video' ? (
            <video
              src={ghiChuSua.duong_dan_tep}
              controls
              className="max-h-44 w-full rounded-xl object-contain"
            />
          ) : ghiChuSua.loai_tep === 'tai_lieu' || ghiChuSua.duong_dan_tep?.toLowerCase().includes('.pdf') ? (
            <div className="flex items-center gap-3 rounded-xl bg-white p-3 dark:bg-slate-900">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">Tài liệu PDF hiện tại</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Bấm Thay tệp khác để cập nhật</p>
              </div>
            </div>
          ) : (
            <img
              src={ghiChuSua.duong_dan_tep}
              alt="Hóa đơn hiện tại"
              loading="lazy"
              decoding="async"
              className="max-h-44 w-full rounded-xl object-contain"
            />
          )}
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputTepRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Thay tệp khác</span>
            </button>
            <button
              type="button"
              onClick={onXoaTepCu}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa tệp hiện tại</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputTepRef.current?.click()}
          disabled={dangNenAnh}
          className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-4 text-center transition hover:border-[#043947] hover:bg-slate-100/70 disabled:opacity-60"
        >
          <div className="flex items-center gap-2 text-slate-500">
            <ImageIcon className="h-4 w-4 text-[#043947]" />
            <Film className="h-4 w-4 text-[#043947]" />
          </div>
          <span className="mt-1.5 text-xs font-semibold text-slate-700">
            {dangNenAnh ? 'Đang nén ảnh...' : 'Bấm để chọn ảnh, PDF hoặc video đính kèm'}
          </span>
          <span className="mt-0.5 text-[11px] text-slate-400">
            JPG, PNG, WEBP, GIF, PDF, MP4, MOV, WEBM
          </span>
        </button>
      )}

      <input
        ref={inputTepRef}
        type="file"
        accept="image/*,video/*,.pdf,application/pdf"
        onChange={chonTep}
        className="hidden"
      />
    </div>
  );
}
