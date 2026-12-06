import { useState, useEffect } from 'react';
import { X, Check, Loader2, AlertCircle } from 'lucide-react';
import { danhMucApi } from '../../api/danhMucApi';
import { useUi } from '../../contexts/UiContext';
import IconDanhMuc, {
  DANH_SACH_ICON_DANH_MUC,
  tuDongChonIconKey,
} from '../common/IconDanhMuc';

const BANG_MAU_GOI_Y = [
  '#043947',
  '#10B981',
  '#E11D48',
  '#F59E0B',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#6366F1',
  '#84CC16',
  '#64748B',
];

export default function ModalFormDanhMuc({ mo, danhMucSua, onDong, onThanhCong }) {
  const { showAlert } = useUi();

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
      onThanhCong();
      onDong();
    } catch (err) {
      setLoiForm(err.message || 'Không thể lưu danh mục. Vui lòng thử lại.');
    } finally {
      setDangLuu(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {danhMucSua ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
            </h2>
            <p className="text-xs text-slate-500">
              Thiết lập tên gọi, biểu tượng và màu sắc hiển thị
            </p>
          </div>

          <button
            type="button"
            onClick={onDong}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={xuLyLuu} className="mt-4 space-y-4">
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
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#043947] focus:outline-none sm:text-sm"
              required
            />
          </div>

          {/* Chọn biểu tượng */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Biểu tượng danh mục
            </label>
            <div className="grid grid-cols-8 gap-1.5">
              {DANH_SACH_ICON_DANH_MUC.map(({ key, label, Icon }) => {
                const dangChon = form.bieu_tuong === key;
                return (
                  <button
                    key={key}
                    type="button"
                    title={label}
                    onClick={() => {
                      setDaChonIconThuCong(true);
                      setForm({ ...form, bieu_tuong: key });
                    }}
                    className={`flex h-9 w-full items-center justify-center rounded-xl border transition ${
                      dangChon
                        ? 'border-[#043947] bg-[#043947] text-white shadow-2xs'
                        : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chọn màu nhận diện */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Màu sắc nhận diện</label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#043947]">
                <span>Tùy chỉnh:</span>
                <input
                  type="color"
                  value={form.mau_sac}
                  onChange={(e) => setForm({ ...form, mau_sac: e.target.value.toUpperCase() })}
                  className="h-6 w-7 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
                />
              </label>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {BANG_MAU_GOI_Y.map((maMau) => {
                const dangChon = form.mau_sac.toUpperCase() === maMau;
                return (
                  <button
                    key={maMau}
                    type="button"
                    onClick={() => setForm({ ...form, mau_sac: maMau })}
                    style={{ backgroundColor: maMau }}
                    className={`flex h-9 w-full items-center justify-center rounded-xl text-white transition ${
                      dangChon ? 'scale-105 ring-2 ring-slate-900 ring-offset-2' : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    {dangChon && <Check className="h-4 w-4 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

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
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none sm:text-sm"
            />
          </div>

          {/* Nút hành động */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onDong}
              disabled={dangLuu}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 sm:text-sm"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={dangLuu}
              className="inline-flex items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:text-sm"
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