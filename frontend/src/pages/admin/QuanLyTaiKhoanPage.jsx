import { useEffect, useState, useCallback } from 'react';
import { Search, Users, History, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useUi } from '../../contexts/UiContext';
import AdminStatCards from '../../components/admin/AdminStatCards';
import BangTaiKhoan from '../../components/admin/BangTaiKhoan';
import BangLichSuDangNhap from '../../components/admin/BangLichSuDangNhap';
import ModalKhoaTaiKhoan from '../../components/admin/ModalKhoaTaiKhoan';
import ModalDoiMatKhauAdmin from '../../components/admin/ModalDoiMatKhauAdmin';
import ModalSuaTaiKhoan from '../../components/admin/ModalSuaTaiKhoan';
import ConfirmModal from '../../components/common/ConfirmModal';
import SectionLoader from '../../components/common/SectionLoader';

export default function QuanLyTaiKhoanPage() {
  const { showAlert } = useUi();
  const [tab, setTab] = useState('tai_khoan'); // 'tai_khoan' | 'lich_su'
  const [thongKe, setThongKe] = useState(null);
  const [taiKhoans, setTaiKhoans] = useState([]);
  const [lichSu, setLichSu] = useState([]);
  const [tuKhoa, setTuKhoa] = useState('');
  const [trangThaiLoc, setTrangThaiLoc] = useState('');
  const [userLocLichSu, setUserLocLichSu] = useState(null);
  const [dangTaiDuLieu, setDangTaiDuLieu] = useState(true);

  // State điều khiển các Modal
  const [tkSua, setTkSua] = useState(null);
  const [tkKhoa, setTkKhoa] = useState(null);
  const [tkMoKhoa, setTkMoKhoa] = useState(null);
  const [tkDoiMatKhau, setTkDoiMatKhau] = useState(null);

  const taiDuLieu = useCallback(async () => {
    setDangTaiDuLieu(true);
    try {
      const [resTk, resList] = await Promise.all([
        adminApi.layThongKe(),
        adminApi.layDanhSachTaiKhoan({ tu_khoa: tuKhoa, trang_thai: trangThaiLoc }),
      ]);
      setThongKe(resTk.data);
      setTaiKhoans(resList.data || []);
    } catch (err) {
      showAlert('error', err.message || 'Không thể tải danh sách tài khoản.');
    } finally {
      setDangTaiDuLieu(false);
    }
  }, [tuKhoa, trangThaiLoc, showAlert]);

  const taiLichSuDangNhap = useCallback(
    async (userId = null) => {
      setDangTaiDuLieu(true);
      try {
        const res = await adminApi.layLichSuDangNhap({ nguoi_dung_id: userId, tu_khoa: tuKhoa });
        setLichSu(res.data || []);
      } catch (err) {
        showAlert('error', err.message || 'Không thể tải lịch sử đăng nhập.');
      } finally {
        setDangTaiDuLieu(false);
      }
    },
    [tuKhoa, showAlert]
  );

  useEffect(() => {
    if (tab === 'tai_khoan') taiDuLieu();
    else taiLichSuDangNhap(userLocLichSu?.id || null);
  }, [tab, taiDuLieu, taiLichSuDangNhap, userLocLichSu]);

  const xuLySuaTaiKhoan = async (id, payload) => {
    try {
      const res = await adminApi.capNhatTaiKhoan(id, payload);
      showAlert('success', res.message || 'Cập nhật thông tin tài khoản thành công.');
      setTkSua(null);
      taiDuLieu();
    } catch (err) {
      const firstErr = err.errors ? Object.values(err.errors)[0][0] : err.message;
      showAlert('error', firstErr || 'Không thể cập nhật thông tin tài khoản.');
    }
  };

  const xuLyKhoaTaiKhoan = async (id, lyDo) => {
    try {
      const res = await adminApi.khoaTaiKhoan(id, { ly_do_khoa: lyDo });
      showAlert('success', res.message);
      setTkKhoa(null);
      taiDuLieu();
    } catch (err) {
      showAlert('error', err.errors?.id?.[0] || err.message);
    }
  };

  const xuLyMoKhoa = async () => {
    try {
      const res = await adminApi.moKhoaTaiKhoan(tkMoKhoa.id);
      showAlert('success', res.message);
      setTkMoKhoa(null);
      taiDuLieu();
    } catch (err) {
      showAlert('error', err.message);
    }
  };

  const xuLyDoiMatKhau = async (id, payload) => {
    try {
      const res = await adminApi.doiMatKhauTaiKhoan(id, payload);
      showAlert('success', res.message);
      setTkDoiMatKhau(null);
    } catch (err) {
      showAlert('error', err.errors?.mat_khau_moi?.[0] || err.message);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 4 Thẻ thống kê vận hành Admin */}
      <AdminStatCards thongKe={thongKe} />

      {/* Thanh chuyển Tab & Bộ lọc bo tròn */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 sm:p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex w-full sm:w-auto rounded-full bg-slate-100/90 p-1">
          <button
            type="button"
            onClick={() => {
              setTab('tai_khoan');
              setUserLocLichSu(null);
            }}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition ${
              tab === 'tai_khoan'
                ? 'bg-[#043947] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Danh sách tài khoản</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('lich_su')}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition ${
              tab === 'lich_su'
                ? 'bg-[#043947] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Lịch sử đăng nhập</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {tab === 'lich_su' && userLocLichSu && (
            <span className="inline-flex items-center justify-between gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
              <span className="truncate max-w-[180px]">{userLocLichSu.email}</span>
              <button
                type="button"
                onClick={() => setUserLocLichSu(null)}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}

          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              placeholder="Tìm tên, email hoặc IP..."
              className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/10"
            />
          </div>

          {tab === 'tai_khoan' && (
            <select
              value={trangThaiLoc}
              onChange={(e) => setTrangThaiLoc(e.target.value)}
              className="w-full sm:w-auto rounded-full border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm text-slate-700 focus:border-[#043947] focus:outline-none focus:ring-2 focus:ring-[#043947]/10"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="1">Đang hoạt động</option>
              <option value="0">Bị khóa</option>
            </select>
          )}
        </div>
      </div>

      {/* Khu vực dữ liệu bên dưới: Load cục bộ ngay tại đây, không phủ toàn trang */}
      {dangTaiDuLieu ? (
        <SectionLoader
          text={
            tab === 'tai_khoan'
              ? 'Đang tải danh sách tài khoản...'
              : 'Đang tải lịch sử đăng nhập...'
          }
        />
      ) : tab === 'tai_khoan' ? (
        <BangTaiKhoan
          danhSach={taiKhoans}
          onEdit={(tk) => setTkSua(tk)}
          onOpenKhoa={(tk) => setTkKhoa(tk)}
          onMoKhoa={(tk) => setTkMoKhoa(tk)}
          onOpenDoiMatKhau={(tk) => setTkDoiMatKhau(tk)}
          onXemLichSu={(tk) => {
            setUserLocLichSu(tk);
            setTab('lich_su');
          }}
        />
      ) : (
        <BangLichSuDangNhap danhSach={lichSu} />
      )}

      {/* Các Modal tách biệt */}
      <ModalSuaTaiKhoan
        taiKhoan={tkSua}
        onClose={() => setTkSua(null)}
        onSubmit={xuLySuaTaiKhoan}
      />

      <ModalKhoaTaiKhoan
        taiKhoan={tkKhoa}
        onClose={() => setTkKhoa(null)}
        onSubmit={xuLyKhoaTaiKhoan}
      />

      <ModalDoiMatKhauAdmin
        taiKhoan={tkDoiMatKhau}
        onClose={() => setTkDoiMatKhau(null)}
        onSubmit={xuLyDoiMatKhau}
      />

      <ConfirmModal
        open={!!tkMoKhoa}
        variant="primary"
        title="Mở khóa tài khoản"
        message={`Bạn có chắc chắn muốn mở khóa cho tài khoản "${tkMoKhoa?.email}" để người dùng đăng nhập trở lại?`}
        confirmText="Mở khóa ngay"
        onConfirm={xuLyMoKhoa}
        onCancel={() => setTkMoKhoa(null)}
      />
    </div>
  );
}