import { Lock, Unlock, KeyRound, Edit, History } from 'lucide-react';

function layChuCaiDau(hoTen = '') {
  const parts = hoTen.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'ND';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function BangTaiKhoan({
  danhSach,
  onEdit,
  onOpenKhoa,
  onMoKhoa,
  onOpenDoiMatKhau,
  onXemLichSu,
}) {
  if (!danhSach.length) {
    return (
      <div className="rounded-2xl border border-slate-200/70 bg-white p-10 text-center text-sm text-slate-500 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        Không tìm thấy tài khoản nào phù hợp với bộ lọc.
      </div>
    );
  }

  return (
    <>
      {/* GIAO DIỆN MOBILE-FIRST (< 768px): Dạng danh sách thẻ chạm trực quan */}
      <div className="space-y-3 md:hidden">
        {danhSach.map((tk) => (
          <div
            key={tk.id}
            className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                  {layChuCaiDau(tk.ho_ten)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{tk.ho_ten}</p>
                  <p className="truncate text-xs text-slate-500">{tk.email}</p>
                </div>
              </div>

              {tk.trang_thai === 1 ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Hoạt động
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  Bị khóa
                </span>
              )}
            </div>

            {tk.trang_thai === 0 && tk.ly_do_khoa && (
              <p className="mt-2.5 rounded-xl bg-rose-50/70 px-3 py-1.5 text-xs text-rose-600">
                Lý do: {tk.ly_do_khoa}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                  {tk.vai_tro === 'quan_tri_vien' ? 'Quản trị viên' : 'Người dùng'}
                </span>
                <span>• {new Date(tk.ngay_tao).toLocaleDateString('vi-VN')}</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onXemLichSu(tk)}
                  aria-label="Lịch sử đăng nhập"
                  className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                >
                  <History className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onEdit(tk)}
                  aria-label="Chỉnh sửa"
                  className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onOpenDoiMatKhau(tk)}
                  aria-label="Đổi mật khẩu"
                  className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                >
                  <KeyRound className="h-4 w-4" />
                </button>
                {tk.trang_thai === 1 ? (
                  <button
                    onClick={() => onOpenKhoa(tk)}
                    aria-label="Khóa tài khoản"
                    className="rounded-xl p-2 text-rose-600 hover:bg-rose-50 active:bg-rose-100"
                  >
                    <Lock className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => onMoKhoa(tk)}
                    aria-label="Mở khóa tài khoản"
                    className="rounded-xl p-2 text-emerald-600 hover:bg-emerald-50 active:bg-emerald-100"
                  >
                    <Unlock className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* GIAO DIỆN DESKTOP (>= 768px): Dạng bảng chuẩn */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className="bg-slate-50/70 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-3.5">Tài khoản</th>
              <th className="px-4 py-3.5">Vai trò</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="px-4 py-3.5">Ngày tạo</th>
              <th className="px-6 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {danhSach.map((tk) => (
              <tr key={tk.id} className="transition hover:bg-slate-50/70">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      {layChuCaiDau(tk.ho_ten)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{tk.ho_ten}</div>
                      <div className="text-xs text-slate-500">{tk.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {tk.vai_tro === 'quan_tri_vien' ? 'Quản trị viên' : 'Người dùng'}
                  </span>
                </td>
                <td className="px-4 py-4">
                  {tk.trang_thai === 1 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Hoạt động
                    </span>
                  ) : (
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        Bị khóa
                      </span>
                      {tk.ly_do_khoa && (
                        <p className="mt-1 max-w-xs truncate text-xs text-rose-600">{tk.ly_do_khoa}</p>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-4 py-4 text-xs text-slate-600">
                  {new Date(tk.ngay_tao).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => onXemLichSu(tk)}
                      title="Lịch sử đăng nhập"
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      <History className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onEdit(tk)}
                      title="Chỉnh sửa thông tin"
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onOpenDoiMatKhau(tk)}
                      title="Đổi mật khẩu"
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      <KeyRound className="h-4 w-4" />
                    </button>
                    {tk.trang_thai === 1 ? (
                      <button
                        onClick={() => onOpenKhoa(tk)}
                        title="Khóa tài khoản"
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Lock className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onMoKhoa(tk)}
                        title="Mở khóa tài khoản"
                        className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                      >
                        <Unlock className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}