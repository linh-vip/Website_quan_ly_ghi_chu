import { Monitor } from 'lucide-react';

export default function BangLichSuDangNhap({ danhSach }) {
  if (!danhSach.length) {
    return (
      <div className="rounded-2xl border border-slate-200/70 bg-white p-10 text-center text-sm text-slate-500 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Chưa có bản ghi lịch sử đăng nhập nào phù hợp.
      </div>
    );
  }

  return (
    <>
      {/* GIAO DIỆN MOBILE-FIRST (< 768px) */}
      <div className="space-y-3 md:hidden">
        {danhSach.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{item.email_dang_nhap}</p>
                {item.nguoi_dung && (
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.nguoi_dung.ho_ten}</p>
                )}
              </div>

              {item.trang_thai_dang_nhap === 'thanh_cong' ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Thành công
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  Thất bại
                </span>
              )}
            </div>

            <div className="mt-2.5 space-y-1 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-700 dark:text-slate-200">IP: {item.dia_chi_ip || '—'}</span>
                <span>{new Date(item.thoi_gian_dang_nhap).toLocaleString('vi-VN')}</span>
              </div>
              <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">{item.trinh_duyet_thiet_bi}</p>
            </div>

            {item.ly_do_that_bai && (
              <p className="mt-2 rounded-xl bg-rose-50/70 px-3 py-1.5 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
                {item.ly_do_that_bai}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* GIAO DIỆN DESKTOP (>= 768px) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] divide-y divide-slate-100 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50/70 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/60">
              <tr>
                <th className="whitespace-nowrap py-3.5 pl-5 pr-4">Thời gian</th>
                <th className="whitespace-nowrap px-4 py-3.5">Email đăng nhập</th>
                <th className="whitespace-nowrap px-4 py-3.5">Địa chỉ IP &amp; Thiết bị</th>
                <th className="whitespace-nowrap px-4 py-3.5">Kết quả</th>
                <th className="whitespace-nowrap py-3.5 pl-4 pr-5">Ghi chú / Lý do</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {danhSach.map((item) => (
                <tr key={item.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="whitespace-nowrap py-4 pl-5 pr-4 text-xs text-slate-600 dark:text-slate-400">
                    {new Date(item.thoi_gian_dang_nhap).toLocaleString('vi-VN')}
                  </td>
                  <td className="max-w-[210px] px-4 py-4">
                    <div className="truncate font-semibold text-slate-900 dark:text-slate-100" title={item.email_dang_nhap}>
                      {item.email_dang_nhap}
                    </div>
                    {item.nguoi_dung && (
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400" title={item.nguoi_dung.ho_ten}>
                        {item.nguoi_dung.ho_ten}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-mono text-xs text-slate-700 dark:text-slate-200">{item.dia_chi_ip || '—'}</div>
                    <div
                      className="mt-0.5 flex max-w-[200px] items-center gap-1 truncate text-xs text-slate-400 dark:text-slate-500 lg:max-w-[240px]"
                      title={item.trinh_duyet_thiet_bi}
                    >
                      <Monitor className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.trinh_duyet_thiet_bi}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    {item.trang_thai_dang_nhap === 'thanh_cong' ? (
                      <span className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        Thành công
                      </span>
                    ) : (
                      <span className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                        Thất bại
                      </span>
                    )}
                  </td>
                  <td className="min-w-[180px] max-w-[260px] py-4 pl-4 pr-5 text-xs leading-relaxed">
                    {item.ly_do_that_bai ? (
                      <span className="text-rose-600 dark:text-rose-400">{item.ly_do_that_bai}</span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}