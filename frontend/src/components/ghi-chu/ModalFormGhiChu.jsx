import { useState, useEffect, useMemo, useRef } from 'react';
import { X, Loader2, AlertCircle, Plus } from 'lucide-react';
import { ghiChuApi } from '../../api/ghiChuApi';
import { danhMucApi } from '../../api/danhMucApi';
import { useUi } from '../../contexts/UiContext';
import { useModalBehavior } from '../../hooks/useModalBehavior';
import IconDanhMuc, { tuDongChonIconKey } from '../common/IconDanhMuc';
import ChonBieuTuongDanhMuc from '../danh-muc/ChonBieuTuongDanhMuc';
import KhuVucDinhKemTep from './KhuVucDinhKemTep';

const layNgayHomNay = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function ModalFormGhiChu({
  mo,
  ghiChuSua,
  danhMucList = [],
  ngayMacDinh = '',
  onDong,
  onThanhCong,
  onDanhMucMoi,
}) {
  const { showAlert, invalidateThongKeCache } = useUi();
  const modalRef = useRef(null);

  const [form, setForm] = useState({
    loai_giao_dich: 'chi',
    danh_muc_id: '',
    ngay_giao_dich: layNgayHomNay(),
    so_tien: '',
    noi_dung: '',
  });
  const [tepMoi, setTepMoi] = useState(null);
  const [xoaTepCu, setXoaTepCu] = useState(false);
  const [loiForm, setLoiForm] = useState('');
  const [dangNenAnh, setDangNenAnh] = useState(false);
  const [dangLuu, setDangLuu] = useState(false);

  // Form tạo nhanh danh mục ngay trong modal
  const [danhMucBoSung, setDanhMucBoSung] = useState([]);
  const [moTaoNhanhDanhMuc, setMoTaoNhanhDanhMuc] = useState(false);

  useModalBehavior({
    isOpen: mo,
    onClose: () => {
      if (moTaoNhanhDanhMuc) {
        setMoTaoNhanhDanhMuc(false);
        return;
      }
      onDong();
    },
    containerRef: modalRef,
  });
  const [formDanhMucNhanh, setFormDanhMucNhanh] = useState({
    ten_danh_muc: '',
    bieu_tuong: 'tag',
    mau_sac: '#043947',
  });
  const [daChonIconNhanh, setDaChonIconNhanh] = useState(false);
  const [loiDanhMucNhanh, setLoiDanhMucNhanh] = useState('');
  const [dangTaoDanhMucNhanh, setDangTaoDanhMucNhanh] = useState(false);

  const danhMucKetHop = useMemo(() => {
    const map = new Map();
    [...danhMucList, ...danhMucBoSung].forEach((dm) => {
      if (dm?.id != null) map.set(String(dm.id), dm);
    });
    return Array.from(map.values());
  }, [danhMucList, danhMucBoSung]);

  useEffect(() => {
    if (!mo) return;
    setLoiForm('');
    setDangNenAnh(false);
    setTepMoi(null);
    setXoaTepCu(false);
    setDanhMucBoSung([]);
    setMoTaoNhanhDanhMuc(false);
    setLoiDanhMucNhanh('');
    setFormDanhMucNhanh({
      ten_danh_muc: '',
      bieu_tuong: 'tag',
      mau_sac: '#043947',
    });
    setDaChonIconNhanh(false);

    if (ghiChuSua) {
      setForm({
        loai_giao_dich: ghiChuSua.loai_giao_dich || 'chi',
        danh_muc_id: ghiChuSua.danh_muc_id ? String(ghiChuSua.danh_muc_id) : '',
        ngay_giao_dich: ghiChuSua.ngay_giao_dich || layNgayHomNay(),
        so_tien: ghiChuSua.so_tien ? String(ghiChuSua.so_tien) : '',
        noi_dung: ghiChuSua.noi_dung || '',
      });
    } else {
      const dmMacDinh = danhMucList.find((dm) => dm.loai_giao_dich === 'chi') || danhMucList[0];
      setForm({
        loai_giao_dich: 'chi',
        danh_muc_id: dmMacDinh ? String(dmMacDinh.id) : '',
        ngay_giao_dich: ngayMacDinh || layNgayHomNay(),
        so_tien: '',
        noi_dung: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mo, ghiChuSua, ngayMacDinh]);

  useEffect(() => {
    if (!mo || ghiChuSua || form.danh_muc_id || danhMucKetHop.length === 0) return;
    const dmMacDinh =
      danhMucKetHop.find((dm) => dm.loai_giao_dich === form.loai_giao_dich) || danhMucKetHop[0];
    if (dmMacDinh) {
      setForm((prev) => ({ ...prev, danh_muc_id: String(dmMacDinh.id) }));
    }
  }, [mo, ghiChuSua, form.danh_muc_id, form.loai_giao_dich, danhMucKetHop]);

  if (!mo) return null;

  const danhMucTheoLoai = danhMucKetHop.filter(
    (dm) => !dm.loai_giao_dich || dm.loai_giao_dich === form.loai_giao_dich
  );
  const danhSachDanhMucHienThi =
    danhMucTheoLoai.length > 0 ? danhMucTheoLoai : danhMucKetHop;

  const doiLoaiGiaoDich = (loaiMoi) => {
    const danhMucPhuHop = danhMucKetHop.filter((dm) => dm.loai_giao_dich === loaiMoi);
    const conHopLe = danhMucPhuHop.some((dm) => String(dm.id) === String(form.danh_muc_id));

    setForm((prev) => ({
      ...prev,
      loai_giao_dich: loaiMoi,
      danh_muc_id: conHopLe
        ? prev.danh_muc_id
        : danhMucPhuHop[0]
          ? String(danhMucPhuHop[0].id)
          : '',
    }));
  };

  const moDongTaoNhanh = () => {
    setLoiDanhMucNhanh('');
    setFormDanhMucNhanh({
      ten_danh_muc: '',
      bieu_tuong: 'tag',
      mau_sac: '#043947',
    });
    setDaChonIconNhanh(false);
    setMoTaoNhanhDanhMuc((prev) => !prev);
  };

  const xuLyTaoNhanhDanhMuc = async () => {
    setLoiDanhMucNhanh('');
    const tenSach = formDanhMucNhanh.ten_danh_muc.trim();
    if (!tenSach) {
      setLoiDanhMucNhanh('Vui lòng nhập tên danh mục.');
      return;
    }

    setDangTaoDanhMucNhanh(true);
    try {
      const res = await danhMucApi.taoMoi({
        ten_danh_muc: tenSach,
        loai_giao_dich: form.loai_giao_dich,
        bieu_tuong: formDanhMucNhanh.bieu_tuong || 'tag',
        mau_sac: formDanhMucNhanh.mau_sac || '#043947',
        mo_ta: '',
      });
      const danhMucMoi = res.data;
      if (danhMucMoi) {
        setDanhMucBoSung((prev) => [...prev, danhMucMoi]);
        setForm((prev) => ({ ...prev, danh_muc_id: String(danhMucMoi.id) }));
      }
      setMoTaoNhanhDanhMuc(false);
      showAlert('success', 'Đã tạo danh mục mới và tự động chọn.');
      invalidateThongKeCache();
      onDanhMucMoi?.();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      setLoiDanhMucNhanh(firstErr || 'Không thể tạo danh mục mới.');
    } finally {
      setDangTaoDanhMucNhanh(false);
    }
  };

  const xuLyLuu = async (e) => {
    e.preventDefault();
    setLoiForm('');

    if (!form.danh_muc_id) {
      setLoiForm('Vui lòng chọn danh mục.');
      return;
    }
    if (!form.so_tien || Number(form.so_tien) <= 0) {
      setLoiForm('Vui lòng nhập số tiền lớn hơn 0.');
      return;
    }

    const formData = new FormData();
    formData.append('loai_giao_dich', form.loai_giao_dich);
    formData.append('danh_muc_id', form.danh_muc_id);
    formData.append('ngay_giao_dich', form.ngay_giao_dich);
    formData.append('so_tien', form.so_tien);
    formData.append('noi_dung', form.noi_dung.trim());
    formData.append('xoa_tep_cu', xoaTepCu ? '1' : '0');

    if (tepMoi) {
      formData.append('tep_dinh_kem', tepMoi);
    }

    setDangLuu(true);
    try {
      if (ghiChuSua) {
        await ghiChuApi.capNhat(ghiChuSua.id, formData);
        showAlert('success', 'Đã cập nhật ghi chú thu chi.');
      } else {
        await ghiChuApi.taoMoi(formData);
        showAlert('success', 'Đã thêm ghi chú thu chi mới.');
      }
      invalidateThongKeCache();
      onThanhCong();
      onDong();
    } catch (err) {
      setLoiForm(err.message || 'Không thể lưu ghi chú. Vui lòng thử lại.');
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
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl"
      >
        {/* Sticky Header */}
        <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-2.5 dark:border-slate-800 sm:px-6 sm:pt-5">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
                {ghiChuSua ? 'Chỉnh sửa ghi chú thu chi' : 'Thêm ghi chú thu chi'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Điền thông tin khoản giao dịch và hóa đơn nếu có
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

          {/* Loại giao dịch */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Loại giao dịch
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => doiLoaiGiaoDich('chi')}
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
                onClick={() => doiLoaiGiaoDich('thu')}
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

          {/* Danh mục & Ngày giao dịch */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Danh mục <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={moDongTaoNhanh}
                  className="inline-flex items-center gap-1 rounded-full bg-[#043947]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#043947] transition hover:bg-[#043947]/15 dark:bg-teal-900/50 dark:text-teal-300 dark:hover:bg-teal-900/70"
                >
                  <Plus className="h-3 w-3" />
                  <span>{moTaoNhanhDanhMuc ? 'Đóng' : 'Tạo nhanh'}</span>
                </button>
              </div>
              <select
                value={form.danh_muc_id}
                onChange={(e) => setForm({ ...form, danh_muc_id: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base font-semibold text-slate-800 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-0 md:text-sm"
                required
              >
                <option value="">-- Chọn danh mục --</option>
                {danhSachDanhMucHienThi.map((dm) => (
                  <option key={dm.id} value={dm.id}>
                    {dm.ten_danh_muc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ngày giao dịch <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={form.ngay_giao_dich}
                onChange={(e) => setForm({ ...form, ngay_giao_dich: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base font-semibold text-slate-800 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-0 md:text-sm"
                required
              />
            </div>
          </div>

          {/* Form thu gọn tạo nhanh danh mục */}
          {moTaoNhanhDanhMuc && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-700 dark:bg-slate-800/80">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                    style={{ backgroundColor: formDanhMucNhanh.mau_sac }}
                  >
                    <IconDanhMuc
                      bieuTuong={formDanhMucNhanh.bieu_tuong}
                      tenDanhMuc={formDanhMucNhanh.ten_danh_muc}
                      className="h-4 w-4"
                    />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Tạo nhanh danh mục {form.loai_giao_dich === 'thu' ? 'Khoản thu (+)' : 'Khoản chi (-)'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Sẽ tự động chọn sau khi tạo xong
                    </p>
                  </div>
                </div>
              </div>

              {loiDanhMucNhanh && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
                  {loiDanhMucNhanh}
                </p>
              )}

              <div>
                <input
                  type="text"
                  maxLength={100}
                  value={formDanhMucNhanh.ten_danh_muc}
                  onChange={(e) => {
                    const tenMoi = e.target.value;
                    setFormDanhMucNhanh((prev) => ({
                      ...prev,
                      ten_danh_muc: tenMoi,
                      bieu_tuong: daChonIconNhanh ? prev.bieu_tuong : tuDongChonIconKey(tenMoi),
                    }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      xuLyTaoNhanhDanhMuc();
                    }
                  }}
                  placeholder="Nhập tên danh mục mới..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 md:min-h-0 md:text-xs"
                />
              </div>

              <ChonBieuTuongDanhMuc
                bieuTuong={formDanhMucNhanh.bieu_tuong}
                mauSac={formDanhMucNhanh.mau_sac}
                onChonBieuTuong={(key) => {
                  setDaChonIconNhanh(true);
                  setFormDanhMucNhanh((prev) => ({ ...prev, bieu_tuong: key }));
                }}
                onChonMauSac={(maMau) =>
                  setFormDanhMucNhanh((prev) => ({ ...prev, mau_sac: maMau }))
                }
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={dangTaoDanhMucNhanh}
                  onClick={() => setMoTaoNhanhDanhMuc(false)}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={dangTaoDanhMucNhanh}
                  onClick={xuLyTaoNhanhDanhMuc}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#043947] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60"
                >
                  {dangTaoDanhMucNhanh && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Tạo danh mục</span>
                </button>
              </div>
            </div>
          )}

          {/* Số tiền */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Số tiền (VNĐ) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              placeholder="Ví dụ: 50000"
              value={form.so_tien}
              onChange={(e) => setForm({ ...form, so_tien: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
              required
            />
          </div>

          {/* Nội dung ghi chú */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nội dung ghi chú
            </label>
            <textarea
              rows={2}
              maxLength={500}
              placeholder="Nhập mô tả khoản thu/chi..."
              value={form.noi_dung}
              onChange={(e) => setForm({ ...form, noi_dung: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-base text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:text-sm"
            />
          </div>

          {/* Đính kèm ảnh / video hóa đơn */}
          <KhuVucDinhKemTep
            ghiChuSua={ghiChuSua}
            tepMoi={tepMoi}
            xoaTepCu={xoaTepCu}
            dangNenAnh={dangNenAnh}
            onChonTepMoi={(file) => {
              setTepMoi(file);
              setXoaTepCu(false);
            }}
            onGoTepMoi={() => setTepMoi(null)}
            onXoaTepCu={() => setXoaTepCu(true)}
            onDangNenAnhChange={setDangNenAnh}
          />

          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onDong}
              disabled={dangLuu || dangNenAnh}
              className="min-h-[44px] rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:min-h-0 sm:text-sm"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={dangLuu || dangNenAnh}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:min-h-0 sm:text-sm"
            >
              {(dangLuu || dangNenAnh) && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {dangNenAnh
                  ? 'Đang nén ảnh...'
                  : ghiChuSua
                    ? 'Lưu thay đổi'
                    : 'Lưu ghi chú'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}