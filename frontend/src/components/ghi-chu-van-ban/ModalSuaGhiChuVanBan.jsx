import { useState, useEffect, useRef } from 'react';
import { X, Pin, Loader2, Tag } from 'lucide-react';
import { ghiChuVanBanApi } from '../../api/ghiChuVanBanApi';
import { useUi } from '../../contexts/UiContext';
import { useModalBehavior } from '../../hooks/useModalBehavior';
import { BANG_MAU_THE_VAN_BAN, layStyleMauThe } from './mauTheVanBan';

function demSoTu(vanBan = '') {
  const sach = vanBan.trim();
  if (!sach) return 0;
  return sach.split(/\s+/).length;
}

export default function ModalSuaGhiChuVanBan({ ghiChu, onDong, onThanhCong }) {
  const { showAlert } = useUi();
  const modalRef = useRef(null);

  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [mauSac, setMauSac] = useState('mac-dinh');
  const [ghim, setGhim] = useState(false);
  const [nhan, setNhan] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  useModalBehavior({
    isOpen: Boolean(ghiChu),
    onClose: onDong,
    containerRef: modalRef,
  });

  useEffect(() => {
    if (ghiChu) {
      setTieuDe(ghiChu.tieu_de || '');
      setNoiDung(ghiChu.noi_dung || '');
      setMauSac(ghiChu.mau_sac || 'mac-dinh');
      setGhim(Boolean(ghiChu.ghim));
      setNhan(ghiChu.nhan || '');
      setDangLuu(false);
    }
  }, [ghiChu]);

  if (!ghiChu) return null;

  const xuLyLuu = async (e) => {
    e.preventDefault();
    if (!noiDung.trim()) {
      showAlert('error', 'Vui lòng nhập nội dung ghi chú.');
      return;
    }

    setDangLuu(true);
    try {
      await ghiChuVanBanApi.capNhat(ghiChu.id, {
        tieu_de: tieuDe.trim() || null,
        noi_dung: noiDung.trim(),
        mau_sac: mauSac,
        ghim,
        nhan: nhan.trim() || null,
      });
      showAlert('success', 'Đã cập nhật ghi chú văn bản.');
      onThanhCong?.();
      onDong();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr || 'Không thể cập nhật ghi chú văn bản.');
    } finally {
      setDangLuu(false);
    }
  };

  const styleMau = layStyleMauThe(mauSac);
  const soTu = demSoTu(noiDung);
  const soKyTu = noiDung.length;

  return (
    <div
      onClick={onDong}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border shadow-2xl transition-colors sm:rounded-2xl ${styleMau.nen}`}
      >
        {/* Sticky Header */}
        <div className="shrink-0 border-b border-black/5 px-5 pb-3 pt-2.5 dark:border-white/10 sm:px-6 sm:pt-5">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-slate-300/80 dark:bg-slate-600 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              maxLength={255}
              value={tieuDe}
              onChange={(e) => setTieuDe(e.target.value)}
              placeholder="Tiêu đề ghi chú..."
              className="w-full bg-transparent text-base font-bold text-slate-900 placeholder:font-semibold placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-lg"
            />

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setGhim((prev) => !prev)}
                title={ghim ? 'Bỏ ghim' : 'Ghim ghi chú'}
                aria-label={ghim ? 'Bỏ ghim' : 'Ghim ghi chú'}
                className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition sm:min-h-[34px] sm:min-w-[34px] ${
                  ghim
                    ? 'bg-[#043947] text-white shadow-2xs'
                    : 'text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10'
                }`}
              >
                <Pin className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onDong}
                aria-label="Đóng"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 transition hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200 sm:min-h-[34px] sm:min-w-[34px]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={xuLyLuu} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
            <div>
              <textarea
                rows={7}
                required
                value={noiDung}
                onChange={(e) => setNoiDung(e.target.value)}
                placeholder="Nội dung ghi chú..."
                className="w-full rounded-2xl border border-black/10 bg-white/60 p-3.5 text-base leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none dark:border-white/10 dark:bg-slate-950/35 dark:text-slate-100 dark:placeholder:text-slate-500 md:text-sm"
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  {soTu} từ • {soKyTu} ký tự
                </span>
                {ghiChu.updated_at && (
                  <span>
                    Cập nhật: {new Date(ghiChu.updated_at).toLocaleString('vi-VN')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white/60 px-3 py-2 dark:border-white/10 dark:bg-slate-950/35">
              <Tag className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                type="text"
                maxLength={100}
                value={nhan}
                onChange={(e) => setNhan(e.target.value)}
                placeholder="Nhãn ngắn (tùy chọn)..."
                className="w-full bg-transparent text-base text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-200 dark:placeholder:text-slate-500 md:text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {BANG_MAU_THE_VAN_BAN.map((mau) => {
                const dangChon = mauSac === mau.key;
                return (
                  <button
                    key={mau.key}
                    type="button"
                    title={mau.ten}
                    aria-label={`Chọn màu ${mau.ten}`}
                    onClick={() => setMauSac(mau.key)}
                    className={`h-8 w-8 rounded-full border transition sm:h-6 sm:w-6 ${mau.cham} ${
                      dangChon
                        ? 'scale-110 ring-2 ring-[#043947] ring-offset-1 dark:ring-teal-400 dark:ring-offset-slate-900'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-black/5 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-white/10 sm:px-6 sm:py-3.5">
            <button
              type="button"
              disabled={dangLuu}
              onClick={onDong}
              className="min-h-[44px] rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 sm:min-h-0 sm:text-sm"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={dangLuu}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0 sm:text-sm"
            >
              {dangLuu && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Lưu thay đổi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
