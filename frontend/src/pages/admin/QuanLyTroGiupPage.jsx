import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  LifeBuoy,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { troGiupApi } from '../../api/troGiupApi';
import { useUi } from '../../contexts/UiContext';
import SectionLoader from '../../components/common/SectionLoader';
import ModalGiaiQuyetTroGiup from '../../components/admin/ModalGiaiQuyetTroGiup';

const TAB_TRANG_THAI = [
  { value: '', label: 'Tất cả' },
  { value: 'cho_xu_ly', label: 'Chờ xử lý' },
  { value: 'da_giai_quyet', label: 'Đã giải quyết' },
  { value: 'tu_choi', label: 'Từ chối' },
];

const NHAN_LOAI_VAN_DE = {
  tai_khoan_bi_khoa: 'Tài khoản bị khóa',
  khong_nhan_duoc_otp: 'Không nhận được OTP',
  loi_dang_nhap: 'Lỗi đăng nhập',
  khac: 'Vấn đề khác',
};

function BadgeTrangThai({ trangThai }) {
  if (trangThai === 'da_giai_quyet') {
    return (
      <span className="inline-flex whitespace-nowrap items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        Đã giải quyết
      </span>
    );
  }
  if (trangThai === 'tu_choi') {
    return (
      <span className="inline-flex whitespace-nowrap items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Từ chối
      </span>
    );
  }
  return (
    <span className="inline-flex whitespace-nowrap items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      <Clock className="h-3.5 w-3.5 shrink-0" />
      Chờ xử lý
    </span>
  );
}

function BadgeTaiKhoanHeThong({ taiKhoan }) {
  if (!taiKhoan) {
    return (
      <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
        Email ngoài hệ thống
      </span>
    );
  }
  if (taiKhoan.bi_khoa) {
    return (
      <span className="mt-1 inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
        Tài khoản bị khóa
      </span>
    );
  }
  return (
    <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
      Đang hoạt động
    </span>
  );
}

export default function QuanLyTroGiupPage() {
  const { showAlert } = useUi();

  const [danhSach, setDanhSach] = useState([]);
  const [phanTrang, setPhanTrang] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [soChoXuLy, setSoChoXuLy] = useState(0);
  const [trangThai, setTrangThai] = useState('');
  const [loaiVanDe, setLoaiVanDe] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const [trang, setTrang] = useState(1);
  const [dangTai, setDangTai] = useState(true);
  const [yeuCauDangXuLy, setYeuCauDangXuLy] = useState(null);

  const taiDuLieu = useCallback(async () => {
    setDangTai(true);
    try {
      const res = await troGiupApi.layDanhSachAdmin({
        trang_thai: trangThai || undefined,
        loai_van_de: loaiVanDe || undefined,
        tu_khoa: tuKhoa.trim() || undefined,
        page: trang,
        per_page: 10,
      });
      setDanhSach(res.data || []);
      setSoChoXuLy(res.so_luong_cho_xu_ly ?? 0);
      setPhanTrang(res.phan_trang || { current_page: 1, last_page: 1, total: 0 });
    } catch (err) {
      showAlert('error', err.message || 'Không thể tải danh sách yêu cầu trợ giúp.');
    } finally {
      setDangTai(false);
    }
  }, [trangThai, loaiVanDe, tuKhoa, trang, showAlert]);

  useEffect(() => {
    taiDuLieu();
  }, [taiDuLieu]);

  const xuLyGiaiQuyet = async (id, payload) => {
    try {
      const res = await troGiupApi.giaiQuyet(id, payload);
      showAlert(
        res.email_da_gui === false ? 'warning' : 'success',
        res.message || 'Đã cập nhật xử lý yêu cầu.'
      );
      setYeuCauDangXuLy(null);
      window.dispatchEvent(new Event('tro-giup-updated'));
      taiDuLieu();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr || 'Không thể cập nhật yêu cầu trợ giúp.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Bộ lọc */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl bg-slate-100/90 p-1 dark:bg-slate-800 sm:flex-wrap sm:rounded-full">
          {TAB_TRANG_THAI.map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => {
                setTrangThai(tab.value);
                setTrang(1);
              }}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition md:min-h-0 ${
                trangThai === tab.value
                  ? 'bg-[#043947] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {tab.value === 'cho_xu_ly' && soChoXuLy > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    trangThai === 'cho_xu_ly'
                      ? 'bg-white/20 text-white'
                      : 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                >
                  {soChoXuLy}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={tuKhoa}
              onChange={(e) => {
                setTuKhoa(e.target.value);
                setTrang(1);
              }}
              placeholder="Tìm email hoặc mã TG-..."
              className="min-h-[44px] w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-base text-slate-700 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 md:min-h-0 md:text-sm"
            />
          </div>

          <select
            value={loaiVanDe}
            onChange={(e) => {
              setLoaiVanDe(e.target.value);
              setTrang(1);
            }}
            className="min-h-[44px] w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-base text-slate-700 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 md:min-h-0 md:w-auto md:text-sm"
          >
            <option value="">Tất cả loại vấn đề</option>
            <option value="tai_khoan_bi_khoa">Tài khoản bị khóa</option>
            <option value="khong_nhan_duoc_otp">Không nhận được OTP</option>
            <option value="loi_dang_nhap">Lỗi đăng nhập</option>
            <option value="khac">Vấn đề khác</option>
          </select>
        </div>
      </div>

      {/* Danh sách yêu cầu */}
      {dangTai ? (
        <SectionLoader text="Đang tải danh sách yêu cầu trợ giúp..." />
      ) : danhSach.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white p-10 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <LifeBuoy className="h-6 w-6" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Không có yêu cầu trợ giúp nào phù hợp.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards (< 768px) */}
          <div className="space-y-3 md:hidden">
            {danhSach.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#043947] dark:text-teal-300">
                      {item.ma_yeu_cau}
                    </span>
                    <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">{item.ho_ten}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.email_lien_he}</p>
                    <BadgeTaiKhoanHeThong taiKhoan={item.tai_khoan_khop} />
                  </div>
                  <BadgeTrangThai trangThai={item.trang_thai} />
                </div>

                <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{item.tieu_de}</p>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    {NHAN_LOAI_VAN_DE[item.loai_van_de] || item.loai_van_de} •{' '}
                    {new Date(item.created_at).toLocaleString('vi-VN')}
                  </p>
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setYeuCauDangXuLy(item)}
                    className="min-h-[40px] rounded-full bg-[#043947] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
                  >
                    Xử lý
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= 768px) */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] divide-y divide-slate-100 text-sm dark:divide-slate-800">
                <thead className="bg-slate-50/70 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/60">
                  <tr>
                    <th className="whitespace-nowrap py-3.5 pl-5 pr-4">Mã yêu cầu</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Người gửi</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Loại vấn đề</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Ngày gửi</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Trạng thái</th>
                    <th className="whitespace-nowrap py-3.5 pl-4 pr-5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {danhSach.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="whitespace-nowrap py-4 pl-5 pr-4 font-mono text-xs font-bold text-[#043947] dark:text-teal-300">
                        {item.ma_yeu_cau}
                      </td>
                      <td className="max-w-[240px] px-4 py-4">
                        <div className="truncate font-semibold text-slate-900 dark:text-slate-100">{item.ho_ten}</div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">{item.email_lien_he}</div>
                        <BadgeTaiKhoanHeThong taiKhoan={item.tai_khoan_khop} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {NHAN_LOAI_VAN_DE[item.loai_van_de] || item.loai_van_de}
                        </div>
                        <div className="mt-0.5 max-w-[200px] truncate text-xs text-slate-500 dark:text-slate-400" title={item.tieu_de}>
                          {item.tieu_de}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600 dark:text-slate-400">
                        {new Date(item.created_at).toLocaleString('vi-VN')}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <BadgeTrangThai trangThai={item.trang_thai} />
                      </td>
                      <td className="whitespace-nowrap py-4 pl-4 pr-5 text-right">
                        <button
                          type="button"
                          onClick={() => setYeuCauDangXuLy(item)}
                          className="rounded-full bg-[#043947] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
                        >
                          Xử lý
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Phân trang */}
          {phanTrang.last_page > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <span>
                Trang <strong>{phanTrang.current_page}</strong> / {phanTrang.last_page} (
                {phanTrang.total} yêu cầu)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={phanTrang.current_page <= 1}
                  onClick={() => setTrang((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Trước
                </button>
                <button
                  type="button"
                  disabled={phanTrang.current_page >= phanTrang.last_page}
                  onClick={() => setTrang((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  Sau
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <ModalGiaiQuyetTroGiup
        yeuCau={yeuCauDangXuLy}
        onClose={() => setYeuCauDangXuLy(null)}
        onSubmit={xuLyGiaiQuyet}
      />
    </div>
  );
}
