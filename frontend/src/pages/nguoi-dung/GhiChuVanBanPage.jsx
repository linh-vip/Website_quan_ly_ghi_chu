import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { ghiChuVanBanApi } from '../../api/ghiChuVanBanApi';
import { useUi } from '../../contexts/UiContext';
import ConfirmModal from '../../components/common/ConfirmModal';
import ThanhTaoGhiChuVanBan from '../../components/ghi-chu-van-ban/ThanhTaoGhiChuVanBan';
import BoLocGhiChuVanBan from '../../components/ghi-chu-van-ban/BoLocGhiChuVanBan';
import DanhSachGhiChuVanBan from '../../components/ghi-chu-van-ban/DanhSachGhiChuVanBan';
import ModalSuaGhiChuVanBan from '../../components/ghi-chu-van-ban/ModalSuaGhiChuVanBan';

function docTrangThaiTuUrl(searchParams) {
  const boLoc = {
    tu_khoa: searchParams.get('tu_khoa') || '',
    mau_sac: searchParams.get('mau_sac') || '',
    chi_ghim: searchParams.get('chi_ghim') === '1',
  };
  const cheDoView = searchParams.get('view') === 'list' ? 'list' : 'grid';
  return { boLoc, cheDoView };
}

function taoSearchParams(boLoc, cheDoView) {
  const params = new URLSearchParams();
  params.set('view', cheDoView === 'list' ? 'list' : 'grid');
  if (boLoc.tu_khoa?.trim()) params.set('tu_khoa', boLoc.tu_khoa);
  if (boLoc.mau_sac) params.set('mau_sac', boLoc.mau_sac);
  if (boLoc.chi_ghim) params.set('chi_ghim', '1');
  return params;
}

function SkeletonGhiChuVanBan() {
  return (
    <div className="grid grid-cols-1 gap-3 animate-pulse sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-3 w-5/6 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-3 w-3/4 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="mt-5 h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      ))}
    </div>
  );
}

export default function GhiChuVanBanPage() {
  const { showAlert } = useUi();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const createBoxRef = useRef(null);
  const searchInputRef = useRef(null);

  const { boLoc, cheDoView } = useMemo(
    () => docTrangThaiTuUrl(searchParams),
    [searchParams]
  );

  useEffect(() => {
    if (!searchParams.has('view')) {
      setSearchParams(taoSearchParams(boLoc, cheDoView), { replace: true });
    }
  }, [searchParams, boLoc, cheDoView, setSearchParams]);

  const [duLieu, setDuLieu] = useState({
    danh_sach: [],
    tong_so: 0,
    so_da_ghim: 0,
  });
  const [dangTai, setDangTai] = useState(true);
  const [moTaoNhanh, setMoTaoNhanh] = useState(false);
  const [ghiChuDangSua, setGhiChuDangSua] = useState(null);
  const [ghiChuCanXoa, setGhiChuCanXoa] = useState(null);

  const kichHoatTaoNhanh = useCallback(() => {
    setMoTaoNhanh(true);
    createBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  useEffect(() => {
    const handleEvent = () => kichHoatTaoNhanh();
    window.addEventListener('ghi-chu-van-ban-them-nhanh', handleEvent);
    return () => window.removeEventListener('ghi-chu-van-ban-them-nhanh', handleEvent);
  }, [kichHoatTaoNhanh]);

  useEffect(() => {
    if (location.state?.themNhanh) {
      kichHoatTaoNhanh();
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location.state, location.pathname, location.search, navigate, kichHoatTaoNhanh]);

  // Phím tắt '/' để tìm kiếm, 'Alt + N' để mở ô tạo ghi chú nhanh
  useEffect(() => {
    const xuLyPhimTat = (e) => {
      if (ghiChuDangSua || ghiChuCanXoa) return;

      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        kichHoatTaoNhanh();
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
  }, [ghiChuDangSua, ghiChuCanXoa, kichHoatTaoNhanh]);

  const taiDanhSach = useCallback(async () => {
    setDangTai(true);
    try {
      const res = await ghiChuVanBanApi.layDanhSach({
        tu_khoa: boLoc.tu_khoa?.trim() || undefined,
        mau_sac: boLoc.mau_sac || undefined,
        chi_ghim: boLoc.chi_ghim ? 1 : undefined,
      });
      setDuLieu(res.data || { danh_sach: [], tong_so: 0, so_da_ghim: 0 });
    } catch (err) {
      showAlert('error', err.message || 'Không thể tải danh sách ghi chú văn bản.');
    } finally {
      setDangTai(false);
    }
  }, [boLoc, showAlert]);

  useEffect(() => {
    taiDanhSach();
  }, [taiDanhSach]);

  const capNhatUrl = useCallback(
    (boLocMoi, viewMoi = cheDoView) => {
      setSearchParams(taoSearchParams(boLocMoi, viewMoi), { replace: true });
    },
    [cheDoView, setSearchParams]
  );

  const datLaiBoLoc = useCallback(() => {
    setSearchParams(
      taoSearchParams({ tu_khoa: '', mau_sac: '', chi_ghim: false }, cheDoView),
      { replace: true }
    );
  }, [cheDoView, setSearchParams]);

  const xuLyToggleGhim = async (item) => {
    try {
      const res = await ghiChuVanBanApi.doiTrangThaiGhim(item.id);
      showAlert('success', res.message || 'Đã cập nhật trạng thái ghim.');
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể cập nhật trạng thái ghim.');
    }
  };

  const xuLySaoChep = async (item) => {
    const vanBanSaoChep = item.tieu_de
      ? `${item.tieu_de}\n\n${item.noi_dung}`
      : item.noi_dung;
    try {
      await navigator.clipboard.writeText(vanBanSaoChep);
      showAlert('success', 'Đã sao chép nội dung ghi chú.');
    } catch {
      showAlert('error', 'Trình duyệt không cho phép sao chép tự động.');
    }
  };

  const xuLyXoa = async () => {
    if (!ghiChuCanXoa) return;
    try {
      await ghiChuVanBanApi.xoa(ghiChuCanXoa.id);
      showAlert('success', 'Đã xóa ghi chú văn bản.');
      setGhiChuCanXoa(null);
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể xóa ghi chú văn bản.');
    }
  };

  return (
    <div className="space-y-4">
      <BoLocGhiChuVanBan
        boLoc={boLoc}
        cheDoView={cheDoView}
        tongSo={duLieu.tong_so ?? 0}
        soDaGhim={duLieu.so_da_ghim ?? 0}
        searchInputRef={searchInputRef}
        onChange={(boLocMoi) => capNhatUrl(boLocMoi, cheDoView)}
        onChangeView={(viewMoi) => capNhatUrl(boLoc, viewMoi)}
        onDatLai={datLaiBoLoc}
      />

      <ThanhTaoGhiChuVanBan
        containerRef={createBoxRef}
        moRong={moTaoNhanh}
        onThayDoiMoRong={setMoTaoNhanh}
        onThanhCong={taiDanhSach}
      />

      {dangTai ? (
        <SkeletonGhiChuVanBan />
      ) : (
        <DanhSachGhiChuVanBan
          danhSach={duLieu.danh_sach}
          cheDoView={cheDoView}
          onToggleGhim={xuLyToggleGhim}
          onCopy={xuLySaoChep}
          onSua={setGhiChuDangSua}
          onXoa={setGhiChuCanXoa}
          onMoTaoMoi={kichHoatTaoNhanh}
        />
      )}

      <ModalSuaGhiChuVanBan
        ghiChu={ghiChuDangSua}
        onDong={() => setGhiChuDangSua(null)}
        onThanhCong={taiDanhSach}
      />

      <ConfirmModal
        open={Boolean(ghiChuCanXoa)}
        variant="danger"
        title="Xóa ghi chú văn bản"
        message={`Bạn có chắc chắn muốn xóa ghi chú "${ghiChuCanXoa?.tieu_de || 'Không tiêu đề'}"?`}
        confirmText="Xóa ghi chú"
        onConfirm={xuLyXoa}
        onCancel={() => setGhiChuCanXoa(null)}
      />
    </div>
  );
}
