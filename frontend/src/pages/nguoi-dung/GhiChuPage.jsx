import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Trash2, Archive, List, CalendarDays } from 'lucide-react';
import { ghiChuApi } from '../../api/ghiChuApi';
import { useUi } from '../../contexts/UiContext';
import { xuatFileCsv } from '../../utils/exportCsv';
import SectionLoader from '../../components/common/SectionLoader';
import { dinhDangTien } from '../../components/thong-ke/TheTongQuanThuChi';
import BoLocGhiChu from '../../components/ghi-chu/BoLocGhiChu';
import DanhSachGhiChu from '../../components/ghi-chu/DanhSachGhiChu';
import LichChiTieu from '../../components/ghi-chu/LichChiTieuThang';
import ModalFormGhiChu from '../../components/ghi-chu/ModalFormGhiChu';
import ModalXemTep from '../../components/ghi-chu/ModalXemTep';

function layBoLocMacDinh() {
  const hienTai = new Date();
  return {
    thang: hienTai.getMonth() + 1,
    nam: hienTai.getFullYear(),
    loai: 'tat_ca',
    danh_muc_id: '',
    tu_khoa: '',
    thung_rac: false,
    page: 1,
    view: 'danh-sach',
  };
}

function docTrangThaiTuUrl(searchParams) {
  const macDinh = layBoLocMacDinh();

  const thangNum = Number(searchParams.get('thang'));
  const namNum = Number(searchParams.get('nam'));
  const pageNum = Number(searchParams.get('page'));
  const loaiParam = searchParams.get('loai');
  const viewParam = searchParams.get('view');

  const boLoc = {
    thang: thangNum >= 1 && thangNum <= 12 ? thangNum : macDinh.thang,
    nam: namNum >= 2000 && namNum <= 2100 ? namNum : macDinh.nam,
    loai: loaiParam === 'thu' || loaiParam === 'chi' ? loaiParam : 'tat_ca',
    danh_muc_id: searchParams.get('danh_muc_id') || '',
    tu_khoa: searchParams.get('tu_khoa') || '',
    thung_rac: searchParams.get('thung_rac') === '1',
    page: pageNum >= 1 ? Math.floor(pageNum) : 1,
  };

  const cheDoView = viewParam === 'lich' ? 'lich' : 'danh-sach';

  const ngay = searchParams.get('ngay') || '';
  const tuNgay = searchParams.get('tu_ngay') || '';
  const denNgay = searchParams.get('den_ngay') || '';
  const cacNgayRaw = searchParams.get('cac_ngay') || '';
  const cacNgay = cacNgayRaw ? cacNgayRaw.split(',').filter(Boolean) : [];

  let boLocNgay = {
    cheDo: 'thang',
    ngay: '',
    tuNgay: '',
    denNgay: '',
    cacNgay: [],
  };
  if (ngay) {
    boLocNgay = { cheDo: 'mot_ngay', ngay, tuNgay: '', denNgay: '', cacNgay: [] };
  } else if (tuNgay) {
    boLocNgay = { cheDo: 'khoang_ngay', ngay: '', tuNgay, denNgay: denNgay || tuNgay, cacNgay: [] };
  } else if (cacNgay.length > 0) {
    boLocNgay = { cheDo: 'nhieu_ngay', ngay: '', tuNgay: '', denNgay: '', cacNgay };
  }

  return { boLoc, boLocNgay, cheDoView };
}

function taoSearchParams(boLoc, boLocNgay, cheDoView) {
  const params = new URLSearchParams();
  params.set('thang', String(boLoc.thang));
  params.set('nam', String(boLoc.nam));
  params.set('view', cheDoView === 'lich' ? 'lich' : 'danh-sach');

  if (boLoc.loai && boLoc.loai !== 'tat_ca') params.set('loai', boLoc.loai);
  if (boLoc.danh_muc_id) params.set('danh_muc_id', String(boLoc.danh_muc_id));
  if (boLoc.tu_khoa?.trim()) params.set('tu_khoa', boLoc.tu_khoa);
  if (boLoc.thung_rac) params.set('thung_rac', '1');
  if (boLoc.page && boLoc.page > 1) params.set('page', String(boLoc.page));

  if (!boLoc.thung_rac && boLocNgay) {
    if (boLocNgay.cheDo === 'mot_ngay' && boLocNgay.ngay) {
      params.set('ngay', boLocNgay.ngay);
    } else if (boLocNgay.cheDo === 'khoang_ngay' && boLocNgay.tuNgay) {
      params.set('tu_ngay', boLocNgay.tuNgay);
      if (boLocNgay.denNgay && boLocNgay.denNgay !== boLocNgay.tuNgay) {
        params.set('den_ngay', boLocNgay.denNgay);
      }
    } else if (boLocNgay.cheDo === 'nhieu_ngay' && boLocNgay.cacNgay?.length > 0) {
      params.set('cac_ngay', boLocNgay.cacNgay.join(','));
    }
  }

  return params;
}

function SkeletonDanhSachGhiChu() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-3.5 animate-pulse">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5 last:border-b-0 last:pb-0 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700" />
              <div className="space-y-2">
                <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-3 w-24 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
            </div>
            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function GhiChuPage() {
  const { showAlert, invalidateThongKeCache } = useUi();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const searchInputRef = useRef(null);
  const [dangXuatCsv, setDangXuatCsv] = useState(false);

  const { boLoc, boLocNgay, cheDoView } = useMemo(
    () => docTrangThaiTuUrl(searchParams),
    [searchParams]
  );

  // Đảm bảo URL luôn có thang, nam, view mặc định khi truy cập /ghi-chu
  useEffect(() => {
    if (!searchParams.has('thang') || !searchParams.has('nam') || !searchParams.has('view')) {
      setSearchParams(taoSearchParams(boLoc, boLocNgay, cheDoView), { replace: true });
    }
  }, [searchParams, boLoc, boLocNgay, cheDoView, setSearchParams]);

  const [danhMucList, setDanhMucList] = useState([]);
  const [duLieu, setDuLieu] = useState({
    danh_sach: [],
    thong_ke_ngay: {},
    so_luong_thung_rac: 0,
    tong_hop: { tong_thu: 0, tong_chi: 0, so_du: 0 },
    phan_trang: null,
  });
  const [dangTai, setDangTai] = useState(true);

  const [moFormModal, setMoFormModal] = useState(false);
  const [ghiChuDangSua, setGhiChuDangSua] = useState(null);
  const [ghiChuXemTep, setGhiChuXemTep] = useState(null);

  // { item, chiXoaCung: boolean }
  const [tacVuXoa, setTacVuXoa] = useState(null);
  const [dangXuLyXoa, setDangXuLyXoa] = useState(false);

  const kichHoatThemMoi = useCallback(() => {
    setGhiChuDangSua(null);
    setMoFormModal(true);
  }, []);

  useEffect(() => {
    const handleEvent = () => kichHoatThemMoi();
    window.addEventListener('ghi-chu-them-nhanh', handleEvent);
    return () => window.removeEventListener('ghi-chu-them-nhanh', handleEvent);
  }, [kichHoatThemMoi]);

  useEffect(() => {
    if (location.state?.themNhanh) {
      kichHoatThemMoi();
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location.state, location.pathname, location.search, navigate, kichHoatThemMoi]);

  // Phím tắt tiện ích: '/' để focus ô tìm kiếm, 'Alt + N' để mở form thêm ghi chú
  useEffect(() => {
    const xuLyPhimTat = (e) => {
      if (moFormModal || ghiChuXemTep || tacVuXoa) return;

      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        kichHoatThemMoi();
        return;
      }

      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = document.activeElement;
        const dangNhapLieu =
          el &&
          (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
        if (dangNhapLieu) return;

        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', xuLyPhimTat);
    return () => window.removeEventListener('keydown', xuLyPhimTat);
  }, [moFormModal, ghiChuXemTep, tacVuXoa, kichHoatThemMoi]);

  const taiDanhMuc = useCallback(async () => {
    try {
      const res = await ghiChuApi.layDanhMucTuyChon();
      setDanhMucList(res.data || []);
    } catch {
      // Bỏ qua lỗi phụ
    }
  }, []);

  const taiDanhSach = useCallback(async () => {
    setDangTai(true);
    try {
      const thamSo = {
        ...boLoc,
        loai_giao_dich: boLoc.loai !== 'tat_ca' ? boLoc.loai : undefined,
        ngay: boLocNgay.cheDo === 'mot_ngay' ? boLocNgay.ngay : undefined,
        tu_ngay: boLocNgay.cheDo === 'khoang_ngay' ? boLocNgay.tuNgay : undefined,
        den_ngay: boLocNgay.cheDo === 'khoang_ngay'
          ? boLocNgay.denNgay || boLocNgay.tuNgay
          : undefined,
        cac_ngay: boLocNgay.cheDo === 'nhieu_ngay' && boLocNgay.cacNgay.length > 0
          ? boLocNgay.cacNgay.join(',')
          : undefined,
      };
      const res = await ghiChuApi.layDanhSach(thamSo);
      setDuLieu(res.data);
    } catch (err) {
      showAlert('error', err.message || 'Không thể tải danh sách ghi chú.');
    } finally {
      setDangTai(false);
    }
  }, [boLoc, boLocNgay, showAlert]);

  useEffect(() => {
    taiDanhMuc();
  }, [taiDanhMuc]);

  useEffect(() => {
    taiDanhSach();
  }, [taiDanhSach]);

  const capNhatBoLocUrl = useCallback(
    (boLocMoi, boLocNgayMoi = boLocNgay, viewMoi = cheDoView) => {
      setSearchParams(taoSearchParams(boLocMoi, boLocNgayMoi, viewMoi), { replace: true });
    },
    [boLocNgay, cheDoView, setSearchParams]
  );

  const datLaiBoLoc = useCallback(() => {
    const macDinh = layBoLocMacDinh();
    const ngayMacDinh = { cheDo: 'thang', ngay: '', tuNgay: '', denNgay: '', cacNgay: [] };
    setSearchParams(taoSearchParams(macDinh, ngayMacDinh, cheDoView), { replace: true });
  }, [cheDoView, setSearchParams]);

  const doiCheDoView = (viewMoi) => {
    capNhatBoLocUrl(boLoc, boLocNgay, viewMoi);
  };

  const xuLyXoaMem = async () => {
    if (!tacVuXoa?.item) return;
    setDangXuLyXoa(true);
    try {
      await ghiChuApi.xoa(tacVuXoa.item.id);
      invalidateThongKeCache();
      showAlert('success', 'Đã chuyển ghi chú vào thùng rác.');
      setTacVuXoa(null);
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể chuyển ghi chú vào thùng rác.');
    } finally {
      setDangXuLyXoa(false);
    }
  };

  const xuLyXoaCung = async () => {
    if (!tacVuXoa?.item) return;
    setDangXuLyXoa(true);
    try {
      await ghiChuApi.xoaVinhVien(tacVuXoa.item.id);
      invalidateThongKeCache();
      showAlert('success', 'Đã xóa vĩnh viễn ghi chú.');
      setTacVuXoa(null);
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể xóa vĩnh viễn ghi chú.');
    } finally {
      setDangXuLyXoa(false);
    }
  };

  const xuLyKhoiPhuc = async (item) => {
    try {
      await ghiChuApi.khoiPhuc(item.id);
      invalidateThongKeCache();
      showAlert('success', 'Đã khôi phục ghi chú.');
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể khôi phục ghi chú.');
    }
  };

  const xuLyXuatCsv = async () => {
    setDangXuatCsv(true);
    try {
      const thamSoCoBan = {
        ...boLoc,
        loai_giao_dich: boLoc.loai !== 'tat_ca' ? boLoc.loai : undefined,
        ngay: boLocNgay.cheDo === 'mot_ngay' ? boLocNgay.ngay : undefined,
        tu_ngay: boLocNgay.cheDo === 'khoang_ngay' ? boLocNgay.tuNgay : undefined,
        den_ngay:
          boLocNgay.cheDo === 'khoang_ngay'
            ? boLocNgay.denNgay || boLocNgay.tuNgay
            : undefined,
        cac_ngay:
          boLocNgay.cheDo === 'nhieu_ngay' && boLocNgay.cacNgay.length > 0
            ? boLocNgay.cacNgay.join(',')
            : undefined,
        per_page: 50,
      };

      const resDau = await ghiChuApi.layDanhSach({ ...thamSoCoBan, page: 1 });
      let tatCaBanGhi = [...(resDau.data?.danh_sach || [])];
      const tongTrang = resDau.data?.phan_trang?.last_page || 1;

      for (let trangTiep = 2; trangTiep <= tongTrang; trangTiep++) {
        const resTiep = await ghiChuApi.layDanhSach({ ...thamSoCoBan, page: trangTiep });
        tatCaBanGhi = tatCaBanGhi.concat(resTiep.data?.danh_sach || []);
      }

      if (tatCaBanGhi.length === 0) {
        showAlert('warning', 'Không có giao dịch nào phù hợp để xuất CSV.');
        return;
      }

      const cacDong = tatCaBanGhi.map((item) => [
        item.ngay_giao_dich || '',
        item.loai_giao_dich === 'thu' ? 'Khoản thu' : 'Khoản chi',
        item.ten_danh_muc || 'Chưa phân loại',
        item.so_tien ?? 0,
        item.noi_dung || '',
      ]);

      xuatFileCsv({
        tenTep: `ghi-chu-thu-chi-${boLoc.thang}-${boLoc.nam}.csv`,
        tieuDeCot: ['Ngày', 'Loại thu/chi', 'Danh mục', 'Số tiền', 'Ghi chú'],
        cacDong,
      });
      showAlert('success', `Đã xuất ${tatCaBanGhi.length} giao dịch ra tệp CSV.`);
    } catch (err) {
      showAlert('error', err.message || 'Không thể xuất báo cáo CSV.');
    } finally {
      setDangXuatCsv(false);
    }
  };

  const dangXemThungRac = Boolean(boLoc.thung_rac);

  return (
    <div className="space-y-4">
      <BoLocGhiChu
        boLoc={boLoc}
        danhMucList={danhMucList}
        soLuongThungRac={duLieu.so_luong_thung_rac ?? 0}
        coBoLocKhacMacDinh={boLocNgay.cheDo !== 'thang'}
        dangXuatCsv={dangXuatCsv}
        searchInputRef={searchInputRef}
        onChange={(boLocMoi) => {
          const resetNgay =
            boLocMoi.thang !== boLoc.thang ||
            boLocMoi.nam !== boLoc.nam ||
            boLocMoi.thung_rac !== boLoc.thung_rac;
          const boLocNgayMoi = resetNgay
            ? { cheDo: 'thang', ngay: '', tuNgay: '', denNgay: '', cacNgay: [] }
            : boLocNgay;

          capNhatBoLocUrl({ ...boLocMoi, page: boLocMoi.page || 1 }, boLocNgayMoi, cheDoView);
        }}
        onDatLai={datLaiBoLoc}
        onXuatCsv={xuLyXuatCsv}
        onThemMoi={() => {
          setGhiChuDangSua(null);
          setMoFormModal(true);
        }}
      />

      {!dangXemThungRac && (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tổng thu lọc</p>
            <p className="mt-1 truncate text-xs font-bold text-emerald-600 dark:text-emerald-400 sm:text-base">
              +{dinhDangTien(duLieu.tong_hop?.tong_thu)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tổng chi lọc</p>
            <p className="mt-1 truncate text-xs font-bold text-rose-600 dark:text-rose-400 sm:text-base">
              -{dinhDangTien(duLieu.tong_hop?.tong_chi)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Chênh lệch</p>
            <p className="mt-1 truncate text-xs font-bold text-[#043947] dark:text-teal-300 sm:text-base">
              {dinhDangTien(duLieu.tong_hop?.so_du)}
            </p>
          </div>
        </div>
      )}

      {/* Thanh chuyển đổi chế độ xem đồng bộ với URL (?view=danh-sach | ?view=lich) */}
      {!dangXemThungRac && (
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white p-1 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => doiCheDoView('danh-sach')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                cheDoView === 'danh-sach'
                  ? 'bg-[#043947] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Danh sách</span>
            </button>
            <button
              type="button"
              onClick={() => doiCheDoView('lich')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                cheDoView === 'lich'
                  ? 'bg-[#043947] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Lịch chi tiêu</span>
            </button>
          </div>

          {boLocNgay.cheDo !== 'thang' && (
            <button
              type="button"
              onClick={() =>
                capNhatBoLocUrl(
                  { ...boLoc, page: 1 },
                  { cheDo: 'thang', ngay: '', tuNgay: '', denNgay: '', cacNgay: [] },
                  cheDoView
                )
              }
              className="text-xs font-semibold text-[#043947] hover:underline dark:text-teal-300"
            >
              Xem cả tháng {boLoc.thang}/{boLoc.nam}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div
          className={
            dangXemThungRac
              ? 'lg:col-span-12'
              : cheDoView === 'lich'
                ? 'hidden lg:col-span-7 lg:block'
                : 'lg:col-span-7'
          }
        >
          {dangTai ? (
            <SkeletonDanhSachGhiChu />
          ) : (
            <DanhSachGhiChu
              danhSach={duLieu.danh_sach}
              phanTrang={duLieu.phan_trang}
              dangXemThungRac={dangXemThungRac}
              onSua={(item) => {
                setGhiChuDangSua(item);
                setMoFormModal(true);
              }}
              onXoa={(item) => setTacVuXoa({ item, chiXoaCung: false })}
              onKhoiPhuc={xuLyKhoiPhuc}
              onXoaVinhVien={(item) => setTacVuXoa({ item, chiXoaCung: true })}
              onXemTep={setGhiChuXemTep}
              onChuyenTrang={(trangMoi) =>
                capNhatBoLocUrl({ ...boLoc, page: trangMoi }, boLocNgay, cheDoView)
              }
              onThemMoi={() => {
                setGhiChuDangSua(null);
                setMoFormModal(true);
              }}
            />
          )}
        </div>

        {!dangXemThungRac && (
          <div
            className={
              cheDoView === 'lich'
                ? 'lg:sticky lg:top-22 lg:col-span-5'
                : 'hidden lg:sticky lg:top-22 lg:col-span-5 lg:block'
            }
          >
            {dangTai && cheDoView === 'lich' ? (
              <SectionLoader text="Đang tải lịch chi tiêu..." />
            ) : (
              <LichChiTieu
                thang={boLoc.thang}
                nam={boLoc.nam}
                thongKeNgay={duLieu.thong_ke_ngay}
                boLocNgay={boLocNgay}
                onThayDoiBoLoc={(boLocMoi) =>
                  capNhatBoLocUrl(
                    { ...boLoc, page: 1 },
                    { ...boLocMoi, cacNgay: boLocMoi.cacNgay || [] },
                    cheDoView
                  )
                }
              />
            )}
          </div>
        )}
      </div>

      <ModalFormGhiChu
        mo={moFormModal}
        ghiChuSua={ghiChuDangSua}
        danhMucList={danhMucList}
        ngayMacDinh={
          boLocNgay.cheDo === 'mot_ngay'
            ? boLocNgay.ngay
            : boLocNgay.cheDo === 'khoang_ngay'
              ? boLocNgay.tuNgay
              : ''
        }
        onDong={() => setMoFormModal(false)}
        onThanhCong={taiDanhSach}
        onDanhMucMoi={taiDanhMuc}
      />

      <ModalXemTep ghiChu={ghiChuXemTep} onDong={() => setGhiChuXemTep(null)} />

      {/* Modal chọn Xóa mềm hoặc Xóa cứng */}
      {tacVuXoa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {tacVuXoa.chiXoaCung ? 'Xóa vĩnh viễn ghi chú?' : 'Tùy chọn xóa ghi chú'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Ghi chú:{' '}
              <strong className="text-slate-900 dark:text-white">
                "{tacVuXoa.item.noi_dung || tacVuXoa.item.ten_danh_muc}"
              </strong>
              .{' '}
              {tacVuXoa.chiXoaCung
                ? 'Dữ liệu và tệp hóa đơn đính kèm sẽ bị xóa vĩnh viễn khỏi hệ thống, không thể khôi phục.'
                : 'Bạn có thể chuyển vào thùng rác (xóa mềm) để khôi phục sau hoặc xóa vĩnh viễn ngay.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={dangXuLyXoa}
                onClick={() => setTacVuXoa(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>

              {!tacVuXoa.chiXoaCung && (
                <button
                  type="button"
                  disabled={dangXuLyXoa}
                  onClick={xuLyXoaMem}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#043947] px-4 py-2 text-xs font-semibold text-white hover:bg-[#032c37] disabled:opacity-60"
                >
                  {dangXuLyXoa ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Archive className="h-3.5 w-3.5" />
                  )}
                  <span>Vào thùng rác (Xóa mềm)</span>
                </button>
              )}

              <button
                type="button"
                disabled={dangXuLyXoa}
                onClick={xuLyXoaCung}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {dangXuLyXoa ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>Xóa vĩnh viễn (Xóa cứng)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
