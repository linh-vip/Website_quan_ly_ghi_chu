import { useEffect, useState } from 'react';
import { thongKeApi } from '../../api/thongKeApi';
import { useUi } from '../../contexts/UiContext';
import SectionLoader from '../../components/common/SectionLoader';
import BoLocThoiGian from '../../components/thong-ke/BoLocThoiGian';
import TheTongQuanThuChi from '../../components/thong-ke/TheTongQuanThuChi';
import BieuDoCotThuChi from '../../components/thong-ke/BieuDoCotThuChi';
import TyTrongDanhMuc from '../../components/thong-ke/TyTrongDanhMuc';
import GiaoDichGanDay from '../../components/thong-ke/GiaoDichGanDay';

export default function ThongKePage() {
  const [boLoc, setBoLoc] = useState(() => {
    const hienTai = new Date();
    return {
      thang: hienTai.getMonth() + 1,
      nam: hienTai.getFullYear(),
      loai_giao_dich: 'tat_ca',
    };
  });
  const [duLieu, setDuLieu] = useState(null);
  const [dangTai, setDangTai] = useState(true);

  const { showAlert } = useUi();

  useEffect(() => {
    let daHuy = false;

    const taiThongKe = async () => {
      setDangTai(true);
      try {
        const res = await thongKeApi.layThongKeTongHop(boLoc);
        if (!daHuy) {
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
  }, [boLoc, showAlert]);

  return (
    <div className="space-y-4 pb-20 sm:space-y-5 lg:pb-0">
      <div>
        <h1 className="text-lg font-bold text-slate-900 sm:text-2xl">Thống kê thu chi</h1>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Tổng quan dòng tiền, tỷ trọng danh mục và các giao dịch gần đây của bạn.
        </p>
      </div>

      <BoLocThoiGian
        thang={boLoc.thang}
        nam={boLoc.nam}
        loaiGiaoDich={boLoc.loai_giao_dich}
        onThayDoi={setBoLoc}
      />

      {dangTai ? (
        <SectionLoader />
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
