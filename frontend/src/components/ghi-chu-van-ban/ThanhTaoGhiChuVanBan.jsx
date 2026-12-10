import { useState, useRef, useEffect } from 'react';
import { Pin, Plus, Loader2, Tag } from 'lucide-react';
import { ghiChuVanBanApi } from '../../api/ghiChuVanBanApi';
import { useUi } from '../../contexts/UiContext';
import { BANG_MAU_THE_VAN_BAN, layStyleMauThe } from './mauTheVanBan';

export default function ThanhTaoGhiChuVanBan({
  moRong,
  onThayDoiMoRong,
  onThanhCong,
  containerRef,
}) {
  const { showAlert } = useUi();
  const noiDungRef = useRef(null);

  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [mauSac, setMauSac] = useState('mac-dinh');
  const [ghim, setGhim] = useState(false);
  const [nhan, setNhan] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const tuDongGianChieuCao = () => {
    const el = noiDungRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(84, el.scrollHeight)}px`;
  };

  useEffect(() => {
    if (moRong) {
      const timer = setTimeout(() => {
        noiDungRef.current?.focus();
        tuDongGianChieuCao();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [moRong]);

  const datLaiForm = () => {
    setTieuDe('');
    setNoiDung('');
    setMauSac('mac-dinh');
    setGhim(false);
    setNhan('');
    if (noiDungRef.current) {
      noiDungRef.current.style.height = 'auto';
    }
    onThayDoiMoRong(false);
  };

  const xuLyLuu = async (e) => {
    e.preventDefault();
    if (!noiDung.trim()) {
      showAlert('error', 'Vui lòng nhập nội dung ghi chú.');
      noiDungRef.current?.focus();
      return;
    }

    setDangLuu(true);
    try {
      await ghiChuVanBanApi.taoMoi({
        tieu_de: tieuDe.trim() || null,
        noi_dung: noiDung.trim(),
        mau_sac: mauSac,
        ghim,
        nhan: nhan.trim() || null,
      });
      showAlert('success', 'Đã lưu ghi chú văn bản.');
      datLaiForm();
      onThanhCong?.();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr || 'Không thể lưu ghi chú văn bản.');
    } finally {
      setDangLuu(false);
    }
  };

  const styleMau = layStyleMauThe(mauSac);

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-2xl">
      {!moRong ? (
        <button
          type="button"
          onClick={() => onThayDoiMoRong(true)}
          className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
        >
          <span className="flex items-center gap-2.5 text-sm font-medium text-slate-400 dark:text-slate-500">
            <Plus className="h-4 w-4 text-[#043947] dark:text-teal-400" />
            <span>Tạo ghi chú văn bản... (nhấn Alt + N)</span>
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Ghi chú nhanh
          </span>
        </button>
      ) : (
        <form
          onSubmit={xuLyLuu}
          className={`rounded-2xl border p-4 shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-colors ${styleMau.nen}`}
        >
          <div className="flex items-start justify-between gap-2">
            <input
              type="text"
              maxLength={255}
              value={tieuDe}
              onChange={(e) => setTieuDe(e.target.value)}
              placeholder="Tiêu đề (không bắt buộc)..."
              className="min-h-[44px] w-full bg-transparent text-base font-bold text-slate-900 placeholder:font-semibold placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 md:min-h-0 md:text-base"
            />
            <button
              type="button"
              onClick={() => setGhim((prev) => !prev)}
              title={ghim ? 'Bỏ ghim' : 'Ghim ghi chú lên đầu'}
              aria-label={ghim ? 'Bỏ ghim' : 'Ghim ghi chú'}
              className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition sm:min-h-[36px] sm:min-w-[36px] ${
                ghim
                  ? 'bg-[#043947] text-white shadow-2xs'
                  : 'text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10'
              }`}
            >
              <Pin className="h-4 w-4" />
            </button>
          </div>

          <textarea
            ref={noiDungRef}
            rows={3}
            value={noiDung}
            onChange={(e) => {
              setNoiDung(e.target.value);
              tuDongGianChieuCao();
            }}
            placeholder="Viết nội dung ghi chú, ý tưởng, việc cần làm..."
            className="mt-2.5 w-full resize-none bg-transparent text-base leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-200 dark:placeholder:text-slate-500 md:text-sm"
          />

          <div className="mt-2 flex items-center gap-2 border-t border-black/5 pt-2.5 dark:border-white/10">
            <Tag className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="text"
              maxLength={100}
              value={nhan}
              onChange={(e) => setNhan(e.target.value)}
              placeholder="Thêm nhãn ngắn (ví dụ: Công việc, Ý tưởng...)"
              className="min-h-[38px] w-full bg-transparent text-base text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-300 dark:placeholder:text-slate-500 md:min-h-0 md:text-xs"
            />
          </div>

          <div className="mt-3 flex flex-col gap-3 border-t border-black/5 pt-3 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            {/* Bảng chọn màu thẻ — cuộn ngang trên mobile để không vỡ hàng */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {BANG_MAU_THE_VAN_BAN.map((mau) => {
                const dangChon = mauSac === mau.key;
                return (
                  <button
                    key={mau.key}
                    type="button"
                    title={mau.ten}
                    aria-label={`Chọn màu ${mau.ten}`}
                    onClick={() => setMauSac(mau.key)}
                    className={`h-8 w-8 shrink-0 rounded-full border transition sm:h-6 sm:w-6 ${mau.cham} ${
                      dangChon
                        ? 'scale-105 ring-2 ring-[#043947] ring-offset-1 dark:ring-teal-400 dark:ring-offset-slate-900'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={dangLuu}
                onClick={datLaiForm}
                className="min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10 md:min-h-0 md:py-1.5 md:text-xs"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={dangLuu}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#043947] px-5 py-2 text-sm font-semibold text-white shadow-2xs transition hover:bg-[#032c37] disabled:opacity-60 md:min-h-0 md:px-4 md:py-1.5 md:text-xs"
              >
                {dangLuu && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{dangLuu ? 'Đang lưu...' : 'Lưu ghi chú'}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
