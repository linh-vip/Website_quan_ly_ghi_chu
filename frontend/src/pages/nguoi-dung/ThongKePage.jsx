import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { thongKeApi } from '../../api/thongKeApi';
import { useUi } from '../../contexts/UiContext';
import { taoKhoaThongKe, useThongKeCache } from '../../hooks/useThongKeCache';
import { xuatFileCsv } from '../../utils/exportCsv';
import BoLocThoiGian from '../../components/thong-ke/BoLocThoiGian';
import TheTongQuanThuChi from '../../components/thong-ke/TheTongQuanThuChi';
import BieuDoCotThuChi from '../../components/thong-ke/BieuDoCotThuChi';
import TyTrongDanhMuc from '../../components/thong-ke/TyTrongDanhMuc';
import GiaoDichGanDay from '../../components/thong-ke/GiaoDichGanDay';

function SkeletonThongKe() {
  return (
    <div className="space-y-4 animate-pulse sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="mt-3 h-6 w-32 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        <div className="h-72 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 lg:col-span-7" />
        <div className="h-72 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 lg:col-span-5" />
      </div>
    </div>
  );
}

export default function ThongKePage() {
  const [boLoc, setBoLoc] = useState(() => {
    const hienTai = new Date();
    return {
      thang: hienTai.getMonth() + 1,
      nam: hienTai.getFullYear(),
      loai_giao_dich: 'tat_ca',
    };
  });

  const { showAlert } = useUi();
  const { getThongKeCache, setThongKeCache } = useThongKeCache();
  const khoaCache = taoKhoaThongKe(boLoc);

  const [duLieu, setDuLieu] = useState(() => getThongKeCache(khoaCache) || null);
  const [dangTai, setDangTai] = useState(() => !getThongKeCache(khoaCache));

  useEffect(() => {
    const duLieuCache = getThongKeCache(khoaCache);
    if (duLieuCache) {
      setDuLieu(duLieuCache);
      setDangTai(false);
      return;
    }

    let daHuy = false;

    const taiThongKe = async () => {
      setDangTai(true);
      try {
        const res = await thongKeApi.layThongKeTongHop(boLoc);
        if (!daHuy) {
          setThongKeCache(khoaCache, res.data);
          setDuLieu(res.data);
        }
      } catch (err) {
        if (!daHuy) {
          showAlert('error', err.message || 'Không thể tải dữ liệu thống kê.');
        }
      } finally {
        if (!daHuy) {
          setDangTai(false);
        }
      }
    };

    taiThongKe();
    return () => {
      daHuy = true;
    };
  }, [boLoc, khoaCache, getThongKeCache, setThongKeCache, showAlert]);

  const xuLyXuatCsv = () => {
    const danhSachDanhMuc = duLieu?.ty_trong_danh_muc || [];
    if (danhSachDanhMuc.length === 0) {
      showAlert('warning', 'Không có dữ liệu danh mục trong kỳ này để xuất CSV.');
      return;
    }

    const nhanLoai =
      boLoc.loai_giao_dich === 'thu'
        ? 'Khoản thu'
        : boLoc.loai_giao_dich === 'chi'
          ? 'Khoản chi'
          : 'Chi tiêu (mặc định)';

    const cacDong = danhSachDanhMuc.map((dm) => [
      dm.ten_danh_muc || 'Chưa phân loại',
      nhanLoai,
      dm.so_luong ?? 0,
      dm.tong_tien ?? 0,
      `${dm.ty_le ?? 0}%`,
    ]);

    xuatFileCsv({
      tenTep: `thong-ke-danh-muc-${boLoc.thang}-${boLoc.nam}.csv`,
      tieuDeCot: ['Danh mục', 'Nhóm giao dịch', 'Số giao dịch', 'Tổng tiền (VNĐ)', 'Tỷ trọng'],
      cacDong,
    });
    showAlert('success', 'Đã xuất báo cáo thống kê danh mục ra tệp CSV.');
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
            Thống kê thu chi
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Tổng quan dòng tiền, tỷ trọng danh mục và các giao dịch gần đây của bạn.
          </p>
        </div>

        <button
          type="button"
          disabled={dangTai || !(duLieu?.ty_trong_danh_muc?.length > 0)}
          onClick={xuLyXuatCsv}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-sm"
        >
          <Download className="h-4 w-4 text-[#043947] dark:text-teal-400" />
          <span>Xuất CSV</span>
        </button>
      </div>

      <BoLocThoiGian
        thang={boLoc.thang}
        nam={boLoc.nam}
        loaiGiaoDich={boLoc.loai_giao_dich}
        onThayDoi={setBoLoc}
      />

      {dangTai ? (
        <SkeletonThongKe />
      ) : (
        <>
          <TheTongQuanThuChi tongQuan={duLieu?.tong_quan} />

          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BieuDoCotThuChi duLieu={duLieu?.bieu_do_ngay} />
            </div>
            <div className="lg:col-span-5">
              <TyTrongDanhMuc danhSach={duLieu?.ty_trong_danh_muc} />
            </div>
          </div>

          <GiaoDichGanDay danhSach={duLieu?.giao_dich_gan_day} />
        </>
      )}
    </div>
  );
}
