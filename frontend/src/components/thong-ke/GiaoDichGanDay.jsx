import { Link } from 'react-router-dom';
import { ArrowRight, ReceiptText } from 'lucide-react';
import { dinhDangTien } from './TheTongQuanThuChi';
import IconDanhMuc from '../common/IconDanhMuc';

export default function GiaoDichGanDay({ giaoDichGanDay, danhSach }) {
  const items = giaoDichGanDay ?? danhSach ?? [];

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      {/* Tiêu đề khối */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base">
            Ghi chú thu chi gần đây
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Các khoản phát sinh mới nhất trong kỳ</p>
        </div>

        <Link
          to="/ghi-chu"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#043947] transition hover:bg-slate-200/80 dark:bg-slate-800 dark:text-teal-300 dark:hover:bg-slate-700"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Trạng thái trống */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <ReceiptText className="h-5 w-5" />
          </span>
          <p className="mt-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            Chưa có ghi chú thu chi nào trong kỳ này
          </p>
          <Link
            to="/ghi-chu"
            className="mt-3 inline-flex min-h-[40px] items-center rounded-full bg-[#043947] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#032c37]"
          >
            + Thêm ghi chú mới
          </Link>
        </div>
      ) : (
        /* Danh sách giao dịch */
        <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((gd) => {
            const laKhoanThu = gd.loai_giao_dich === 'thu';

            return (
              <div
                key={gd.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-2 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: gd.mau_sac || '#043947' }}
                  >
                    <IconDanhMuc
                      bieuTuong={gd.bieu_tuong}
                      tenDanhMuc={gd.ten_danh_muc}
                      className="h-4 w-4"
                    />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm">
                      {gd.noi_dung || gd.ten_danh_muc}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                      <span className="truncate font-medium text-slate-600 dark:text-slate-300">
                        {gd.ten_danh_muc}
                      </span>
                      <span>•</span>
                      <span className="shrink-0">
                        {new Date(gd.ngay_giao_dich).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-xs font-bold tabular-nums sm:text-sm ${
                    laKhoanThu ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {laKhoanThu ? '+' : '-'}
                  {dinhDangTien(gd.so_tien)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}