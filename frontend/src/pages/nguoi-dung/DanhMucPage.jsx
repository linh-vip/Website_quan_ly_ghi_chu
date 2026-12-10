import { useState, useEffect, useCallback } from 'react';
import { Loader2, Archive, Trash2 } from 'lucide-react';
import { danhMucApi } from '../../api/danhMucApi';
import { useUi } from '../../contexts/UiContext';
import BoLocDanhMuc from '../../components/danh-muc/BoLocDanhMuc';
import DanhSachDanhMuc from '../../components/danh-muc/DanhSachDanhMuc';
import ModalFormDanhMuc from '../../components/danh-muc/ModalFormDanhMuc';

function SkeletonDanhMuc() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-3 w-16 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-3 w-14 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DanhMucPage() {
  const { showAlert, invalidateThongKeCache } = useUi();

  const [boLoc, setBoLoc] = useState({
    loai: 'tat_ca',
    tu_khoa: '',
    thung_rac: false,
  });
  const [duLieu, setDuLieu] = useState({
    danh_sach: [],
    so_luong_thung_rac: 0,
    thong_ke: { tong_danh_muc: 0, so_danh_muc_chi: 0, so_danh_muc_thu: 0 },
  });
  const [dangTai, setDangTai] = useState(true);

  const [moFormModal, setMoFormModal] = useState(false);
  const [danhMucDangSua, setDanhMucDangSua] = useState(null);
  const [tacVuXoa, setTacVuXoa] = useState(null);
  const [dangXuLyXoa, setDangXuLyXoa] = useState(false);

  const taiDanhSach = useCallback(async () => {
    setDangTai(true);
    try {
      const res = await danhMucApi.layDanhSach(boLoc);
      setDuLieu(res.data);
    } catch (err) {
      showAlert('error', err.message || 'Không thể tải danh sách danh mục.');
    } finally {
      setDangTai(false);
    }
  }, [boLoc, showAlert]);

  useEffect(() => {
    taiDanhSach();
  }, [taiDanhSach]);

  const xuLyXoaMem = async () => {
    if (!tacVuXoa?.item) return;
    setDangXuLyXoa(true);
    try {
      await danhMucApi.xoa(tacVuXoa.item.id);
      invalidateThongKeCache();
      showAlert('success', 'Đã chuyển danh mục vào thùng rác.');
      setTacVuXoa(null);
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể chuyển danh mục vào thùng rác.');
    } finally {
      setDangXuLyXoa(false);
    }
  };

  const xuLyXoaCung = async () => {
    if (!tacVuXoa?.item) return;
    setDangXuLyXoa(true);
    try {
      await danhMucApi.xoaVinhVien(tacVuXoa.item.id);
      invalidateThongKeCache();
      showAlert('success', 'Đã xóa vĩnh viễn danh mục.');
      setTacVuXoa(null);
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể xóa vĩnh viễn danh mục.');
    } finally {
      setDangXuLyXoa(false);
    }
  };

  const xuLyKhoiPhuc = async (item) => {
    try {
      await danhMucApi.khoiPhuc(item.id);
      invalidateThongKeCache();
      showAlert('success', 'Đã khôi phục danh mục.');
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể khôi phục danh mục.');
    }
  };

  const dangXemThungRac = Boolean(boLoc.thung_rac);

  return (
    <div className="space-y-4">
      <BoLocDanhMuc
        boLoc={boLoc}
        thongKe={duLieu.thong_ke}
        soLuongThungRac={duLieu.so_luong_thung_rac ?? 0}
        onChange={setBoLoc}
        onThemMoi={() => {
          setDanhMucDangSua(null);
          setMoFormModal(true);
        }}
      />

      {dangTai ? (
        <SkeletonDanhMuc />
      ) : (
        <DanhSachDanhMuc
          danhSach={duLieu.danh_sach}
          dangXemThungRac={dangXemThungRac}
          onSua={(item) => {
            setDanhMucDangSua(item);
            setMoFormModal(true);
          }}
          onXoa={(item) => setTacVuXoa({ item, chiXoaCung: false })}
          onKhoiPhuc={xuLyKhoiPhuc}
          onXoaVinhVien={(item) => setTacVuXoa({ item, chiXoaCung: true })}
          onThemMoi={() => {
            setDanhMucDangSua(null);
            setMoFormModal(true);
          }}
        />
      )}

      <ModalFormDanhMuc
        mo={moFormModal}
        danhMucSua={danhMucDangSua}
        onDong={() => setMoFormModal(false)}
        onThanhCong={taiDanhSach}
      />

      {/* Modal chọn Xóa mềm hoặc Xóa cứng */}
      {tacVuXoa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {tacVuXoa.chiXoaCung ? 'Xóa vĩnh viễn danh mục?' : 'Tùy chọn xóa danh mục'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Danh mục:{' '}
              <strong className="text-slate-900 dark:text-white">"{tacVuXoa.item.ten_danh_muc}"</strong>.{' '}
              {tacVuXoa.chiXoaCung
                ? 'Danh mục sẽ bị xóa vĩnh viễn khỏi cơ sở dữ liệu, không thể khôi phục.'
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