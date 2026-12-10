import { useState, useEffect, useRef } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { danhMucApi } from '../../api/danhMucApi';
import { useUi } from '../../contexts/UiContext';
import { useModalBehavior } from '../../hooks/useModalBehavior';
import IconDanhMuc, { tuDongChonIconKey } from '../common/IconDanhMuc';
import ChonBieuTuongDanhMuc from './ChonBieuTuongDanhMuc';

export default function ModalFormDanhMuc({ mo, danhMucSua, onDong, onThanhCong }) {
  const { showAlert, invalidateThongKeCache } = useUi();
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: mo,
    onClose: onDong,
    containerRef: modalRef,
  });

  const [form, setForm] = useState({
    ten_danh_muc: '',
    loai_giao_dich: 'chi',
    bieu_tuong: 'tag',
    mau_sac: '#043947',
    mo_ta: '',
  });
  const [daChonIconThuCong, setDaChonIconThuCong] = useState(false);
  const [loiForm, setLoiForm] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    if (!mo) return;
    setLoiForm('');

    if (danhMucSua) {
      setForm({
        ten_danh_muc: danhMucSua.ten_danh_muc || '',
        loai_giao_dich: danhMucSua.loai_giao_dich || 'chi',
        bieu_tuong: danhMucSua.bieu_tuong || tuDongChonIconKey(danhMucSua.ten_danh_muc),
        mau_sac: (danhMucSua.mau_sac || '#043947').toUpperCase(),
        mo_ta: danhMucSua.mo_ta || '',
      });
      setDaChonIconThuCong(Boolean(danhMucSua.bieu_tuong));
    } else {
      setForm({
        ten_danh_muc: '',
        loai_giao_dich: 'chi',
        bieu_tuong: 'tag',
        mau_sac: '#043947',
        mo_ta: '',
      });
      setDaChonIconThuCong(false);
    }
  }, [mo, danhMucSua]);

  if (!mo) return null;

  const nhapTenDanhMuc = (tenMoi) => {
    setForm((prev) => ({
      ...prev,
      ten_danh_muc: tenMoi,
      bieu_tuong: daChonIconThuCong ? prev.bieu_tuong : tuDongChonIconKey(tenMoi),
    }));
  };

  const xuLyLuu = async (e) => {
    e.preventDefault();
    setLoiForm('');

    if (!form.ten_danh_muc.trim()) {
      setLoiForm('Vui lòng nhập tên danh mục.');
      return;
    }

    setDangLuu(true);
    try {
      if (danhMucSua) {
        await danhMucApi.capNhat(danhMucSua.id, form);
        showAlert('success', 'Đã cập nhật danh mục.');
      } else {
        await danhMucApi.taoMoi(form);
        showAlert('success', 'Đã thêm danh mục mới.');
      }
      invalidateThongKeCache();
      onThanhCong();
      onDong();
    } catch (err) {
      setLoiForm(err.message || 'Không thể lưu danh mục. Vui lòng thử lại.');
    } finally {
      setDangLuu(false);
    }
  };

  return (
    <div
      onClick={onDong}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl"
      >
        <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-2.5 dark:border-slate-800 sm:px-6 sm:pt-5">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
                {danhMucSua ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Thiết lập tên gọi, biểu tượng và màu sắc hiển thị
              </p>
            </div>

            <button
              type="button"
              onClick={onDong}
              aria-label="Đóng"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 sm:min-h-0 sm:min-w-0 sm:p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={xuLyLuu} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          {loiForm && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loiForm}</span>
            </div>
          )}

          {/* Xem trước thẻ nhận diện */}
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs transition-colors"
              style={{ backgroundColor: form.mau_sac }}
            >
              <IconDanhMuc
                bieuTuong={form.bieu_tuong}
                tenDanhMuc={form.ten_danh_muc}
                className="h-5 w-5"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {form.ten_danh_muc.trim() || 'Tên danh mục xem trước'}
              </p>
              <span
                className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  form.loai_giao_dich === 'thu'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {form.loai_giao_dich === 'thu' ? 'Khoản thu (+)' : 'Khoản chi (-)'}
              </span>
            </div>
          </div>

          {/* Loại giao dịch */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Áp dụng cho nhóm
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setForm({ ...form, loai_giao_dich: 'chi' })}
                className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  form.loai_giao_dich === 'chi'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Khoản chi (-)
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, loai_giao_dich: 'thu' })}
                className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  form.loai_giao_dich === 'thu'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Khoản thu (+)
              </button>
            </div>
          </div>

          {/* Tên danh mục */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tên danh mục <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={100}
              placeholder="Ví dụ: Ăn uống, Tiền nhà, Lương tháng, Thưởng..."
              value={form.ten_danh_muc}
              onChange={(e) => nhapTenDanhMuc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
              required
            />
          </div>

          <ChonBieuTuongDanhMuc
            bieuTuong={form.bieu_tuong}
            mauSac={form.mau_sac}
            onChonBieuTuong={(key) => {
              setDaChonIconThuCong(true);
              setForm((prev) => ({ ...prev, bieu_tuong: key }));
            }}
            onChonMauSac={(maMau) => setForm((prev) => ({ ...prev, mau_sac: maMau }))}
          />

          {/* Mô tả ngắn */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Mô tả ngắn (không bắt buộc)
            </label>
            <input
              type="text"
              maxLength={255}
              placeholder="Ghi chú phạm vi áp dụng của danh mục..."
              value={form.mo_ta}
              onChange={(e) => setForm({ ...form, mo_ta: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
            />
          </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onDong}
              disabled={dangLuu}
              className="min-h-[44px] rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:min-h-0 sm:text-sm"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={dangLuu}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0 sm:text-sm"
            >
              {dangLuu && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{danhMucSua ? 'Lưu thay đổi' : 'Tạo danh mục'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}