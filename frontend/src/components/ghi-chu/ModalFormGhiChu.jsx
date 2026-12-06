import { useState, useEffect, useRef } from 'react';
import { X, Upload, Trash2, Loader2, AlertCircle, Image as ImageIcon, Film } from 'lucide-react';
import { ghiChuApi } from '../../api/ghiChuApi';
import { useUi } from '../../contexts/UiContext';
import { compressImage } from '../../utils/compressImage';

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
}) {
  const { showAlert } = useUi();
  const inputTepRef = useRef(null);

  const [form, setForm] = useState({
    loai_giao_dich: 'chi',
    danh_muc_id: '',
    ngay_giao_dich: layNgayHomNay(),
    so_tien: '',
    noi_dung: '',
  });
  const [tepMoi, setTepMoi] = useState(null);
  const [xemTruocTepMoi, setXemTruocTepMoi] = useState(null);
  const [xoaTepCu, setXoaTepCu] = useState(false);
  const [loiForm, setLoiForm] = useState('');
  const [dangNenAnh, setDangNenAnh] = useState(false);
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    if (!mo) return;
    setLoiForm('');
    setDangNenAnh(false);
    setTepMoi(null);
    setXemTruocTepMoi(null);
    setXoaTepCu(false);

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
  }, [mo, ghiChuSua, danhMucList, ngayMacDinh]);

  useEffect(() => {
    return () => {
      if (xemTruocTepMoi?.url) {
        URL.revokeObjectURL(xemTruocTepMoi.url);
      }
    };
  }, [xemTruocTepMoi]);

  if (!mo) return null;

  const danhMucTheoLoai = danhMucList.filter(
    (dm) => !dm.loai_giao_dich || dm.loai_giao_dich === form.loai_giao_dich
  );
  const danhSachDanhMucHienThi =
    danhMucTheoLoai.length > 0 ? danhMucTheoLoai : danhMucList;

  const doiLoaiGiaoDich = (loaiMoi) => {
    const danhMucPhuHop = danhMucList.filter((dm) => dm.loai_giao_dich === loaiMoi);
    const conHopLe = danhMucPhuHop.some((dm) => String(dm.id) === String(form.danh_muc_id));

    setForm((prev) => ({
      ...prev,
      loai_giao_dich: loaiMoi,
      danh_muc_id: conHopLe
        ? prev.danh_muc_id
        : danhMucPhuHop[0]
          ? String(danhMucPhuHop[0].id)
          : prev.danh_muc_id,
    }));
  };

  const chonTep = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (xemTruocTepMoi?.url) {
      URL.revokeObjectURL(xemTruocTepMoi.url);
    }

    setDangNenAnh(true);
    try {
      const processedFile = file.type?.startsWith('image/')
        ? await compressImage(file)
        : file;

      setTepMoi(processedFile);
      setXoaTepCu(false);
      setXemTruocTepMoi({
        url: URL.createObjectURL(processedFile),
        laVideo: processedFile.type.startsWith('video/'),
        ten: processedFile.name,
      });
    } finally {
      setDangNenAnh(false);
    }
  };

  const goTepMoi = () => {
    if (xemTruocTepMoi?.url) {
      URL.revokeObjectURL(xemTruocTepMoi.url);
    }
    setTepMoi(null);
    setXemTruocTepMoi(null);
    if (inputTepRef.current) {
      inputTepRef.current.value = '';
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
      onThanhCong();
      onDong();
    } catch (err) {
      setLoiForm(err.message || 'Không thể lưu ghi chú. Vui lòng thử lại.');
    } finally {
      setDangLuu(false);
    }
  };

  const dangCoTepCu = Boolean(ghiChuSua?.duong_dan_tep) && !xoaTepCu && !xemTruocTepMoi;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {ghiChuSua ? 'Chỉnh sửa ghi chú thu chi' : 'Thêm ghi chú thu chi'}
            </h2>
            <p className="text-xs text-slate-500">
              Điền thông tin khoản giao dịch và hóa đơn nếu có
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
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Danh mục <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.danh_muc_id}
                onChange={(e) => setForm({ ...form, danh_muc_id: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 focus:border-[#043947] focus:outline-none sm:text-sm"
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
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Ngày giao dịch <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={form.ngay_giao_dich}
                onChange={(e) => setForm({ ...form, ngay_giao_dich: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 focus:border-[#043947] focus:outline-none sm:text-sm"
                required
              />
            </div>
          </div>

          {/* Số tiền */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Số tiền (VNĐ) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="any"
              placeholder="Ví dụ: 50000"
              value={form.so_tien}
              onChange={(e) => setForm({ ...form, so_tien: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#043947] focus:outline-none"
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
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none sm:text-sm"
            />
          </div>

          {/* Đính kèm ảnh / video hóa đơn */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Ảnh / Video hóa đơn (tối đa 20MB)
            </label>

            {xemTruocTepMoi ? (
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
                {xemTruocTepMoi.laVideo ? (
                  <video
                    src={xemTruocTepMoi.url}
                    controls
                    className="max-h-44 w-full rounded-xl object-contain"
                  />
                ) : (
                  <img
                    src={xemTruocTepMoi.url}
                    alt="Xem trước tệp đính kèm"
                    className="max-h-44 w-full rounded-xl object-contain"
                  />
                )}
                <button
                  type="button"
                  onClick={goTepMoi}
                  className="mt-2 inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Gỡ tệp vừa chọn</span>
                </button>
              </div>
            ) : dangCoTepCu ? (
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
                {ghiChuSua.loai_tep === 'video' ? (
                  <video
                    src={ghiChuSua.duong_dan_tep}
                    controls
                    className="max-h-44 w-full rounded-xl object-contain"
                  />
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
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Thay tệp khác</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setXoaTepCu(true)}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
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
                className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-4 text-center transition hover:border-[#043947] hover:bg-slate-100/70"
              >
                <div className="flex items-center gap-2 text-slate-500">
                  <ImageIcon className="h-4 w-4 text-[#043947]" />
                  <Film className="h-4 w-4 text-[#043947]" />
                </div>
                <span className="mt-1.5 text-xs font-semibold text-slate-700">
                  Bấm để chọn ảnh hoặc video đính kèm
                </span>
                <span className="mt-0.5 text-[11px] text-slate-400">
                  JPG, PNG, WEBP, GIF, MP4, MOV, WEBM
                </span>
              </button>
            )}

            <input
              ref={inputTepRef}
              type="file"
              accept="image/*,video/*"
              onChange={chonTep}
              className="hidden"
            />
          </div>

          {/* Nút hành động */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onDong}
              disabled={dangLuu || dangNenAnh}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60 sm:text-sm"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={dangLuu || dangNenAnh}
              className="inline-flex items-center gap-2 rounded-full bg-[#043947] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#032c37] disabled:opacity-60 sm:text-sm"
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