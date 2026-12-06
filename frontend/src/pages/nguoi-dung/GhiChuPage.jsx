import { useState, useEffect, useCallback } from 'react';
import { Loader2, Trash2, Archive } from 'lucide-react';
import { ghiChuApi } from '../../api/ghiChuApi';
import { useUi } from '../../contexts/UiContext';
import SectionLoader from '../../components/common/SectionLoader';
import { dinhDangTien } from '../../components/thong-ke/TheTongQuanThuChi';
import BoLocGhiChu from '../../components/ghi-chu/BoLocGhiChu';
import DanhSachGhiChu from '../../components/ghi-chu/DanhSachGhiChu';
import LichChiTieu from '../../components/ghi-chu/LichChiTieuThang';
import ModalFormGhiChu from '../../components/ghi-chu/ModalFormGhiChu';
import ModalXemTep from '../../components/ghi-chu/ModalXemTep';

export default function GhiChuPage() {
  const { showAlert } = useUi();
  const hienTai = new Date();

  const [boLoc, setBoLoc] = useState({
    thang: hienTai.getMonth() + 1,
    nam: hienTai.getFullYear(),
    loai: 'tat_ca',
    danh_muc_id: '',
    tu_khoa: '',
    thung_rac: false,
    page: 1,
  });
  const [boLocNgay, setBoLocNgay] = useState({
    cheDo: 'thang',
    ngay: '',
    tuNgay: '',
    denNgay: '',
    cacNgay: [],
  });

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

  const xuLyXoaMem = async () => {
    if (!tacVuXoa?.item) return;
    setDangXuLyXoa(true);
    try {
      await ghiChuApi.xoa(tacVuXoa.item.id);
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
      showAlert('success', 'Đã khôi phục ghi chú.');
      taiDanhSach();
    } catch (err) {
      showAlert('error', err.message || 'Không thể khôi phục ghi chú.');
    }
  };

  const dangXemThungRac = Boolean(boLoc.thung_rac);

  return (
    <div className="space-y-4">
      <BoLocGhiChu
        boLoc={boLoc}
        danhMucList={danhMucList}
        soLuongThungRac={duLieu.so_luong_thung_rac ?? 0}
        onChange={(boLocMoi) => {
          if (
            boLocMoi.thang !== boLoc.thang ||
            boLocMoi.nam !== boLoc.nam ||
            boLocMoi.thung_rac !== boLoc.thung_rac
          ) {
            setBoLocNgay({
              cheDo: 'thang',
              ngay: '',
              tuNgay: '',
              denNgay: '',
              cacNgay: [],
            });
          }
          setBoLoc({ ...boLocMoi, page: boLocMoi.page || 1 });
        }}
        onThemMoi={() => {
          setGhiChuDangSua(null);
          setMoFormModal(true);
        }}
      />

      {!dangXemThungRac && (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <p className="text-[11px] font-medium text-slate-500">Tổng thu lọc</p>
            <p className="mt-1 truncate text-xs font-bold text-emerald-600 sm:text-base">
              +{dinhDangTien(duLieu.tong_hop?.tong_thu)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <p className="text-[11px] font-medium text-slate-500">Tổng chi lọc</p>
            <p className="mt-1 truncate text-xs font-bold text-rose-600 sm:text-base">
              -{dinhDangTien(duLieu.tong_hop?.tong_chi)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <p className="text-[11px] font-medium text-slate-500">Chênh lệch</p>
            <p className="mt-1 truncate text-xs font-bold text-[#043947] sm:text-base">
              {dinhDangTien(duLieu.tong_hop?.so_du)}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className={dangXemThungRac ? 'lg:col-span-12' : 'lg:col-span-7'}>
          {dangTai ? (
            <SectionLoader text="Đang tải danh sách ghi chú..." />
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
              onChuyenTrang={(trangMoi) => setBoLoc((prev) => ({ ...prev, page: trangMoi }))}
              onThemMoi={() => {
                setGhiChuDangSua(null);
                setMoFormModal(true);
              }}
            />
          )}
        </div>

        {!dangXemThungRac && (
          <div className="lg:sticky lg:top-22 lg:col-span-5">
            <LichChiTieu
              thang={boLoc.thang}
              nam={boLoc.nam}
              thongKeNgay={duLieu.thong_ke_ngay}
              boLocNgay={boLocNgay}
              onThayDoiBoLoc={(boLocMoi) =>
                setBoLocNgay({ ...boLocMoi, cacNgay: boLocMoi.cacNgay || [] })
              }
            />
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
      />

      <ModalXemTep ghiChu={ghiChuXemTep} onDong={() => setGhiChuXemTep(null)} />

      {/* Modal chọn Xóa mềm hoặc Xóa cứng */}
      {tacVuXoa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              {tacVuXoa.chiXoaCung ? 'Xóa vĩnh viễn ghi chú?' : 'Tùy chọn xóa ghi chú'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Ghi chú:{' '}
              <strong className="text-slate-900">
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
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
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