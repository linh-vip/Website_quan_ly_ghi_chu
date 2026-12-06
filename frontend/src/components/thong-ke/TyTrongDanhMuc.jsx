const formatTien = (soTien = 0) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(soTien) || 0);

export default function TyTrongDanhMuc({ danhSach = [] }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:p-5">
      <div className="mb-3 sm:mb-4">
        <h2 className="text-sm font-bold text-slate-900 sm:text-base">Tỷ trọng theo danh mục</h2>
        <p className="text-xs text-slate-500">Phân bổ phần trăm theo từng nhóm thu/chi</p>
      </div>

      {danhSach.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400 sm:text-sm">
          Chưa có dữ liệu danh mục.
        </p>
      ) : (
        <div className="space-y-3.5 sm:space-y-4">
          {danhSach.map((item) => (
            <div key={`${item.danh_muc_id}-${item.loai_giao_dich}`}>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2 font-semibold text-slate-800">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.ma_mau || '#3B82F6' }}
                  />
                  <span className="truncate">{item.ten_danh_muc}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-slate-600 sm:gap-2">
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatTien(item.tong_tien)}
                  </span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
                    {item.ty_le}%
                  </span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(0, item.ty_le))}%`,
                    backgroundColor: item.ma_mau || '#3B82F6',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
