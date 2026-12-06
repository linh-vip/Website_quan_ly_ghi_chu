import { Users, ShieldCheck, Lock, TrendingUp } from 'lucide-react';

export default function AdminStatCards({ thongKe }) {
  if (!thongKe) return null;

  const tyLeKhaDung =
    thongKe.tong_tai_khoan > 0
      ? Math.round((thongKe.dang_hoat_dong / thongKe.tong_tai_khoan) * 100)
      : 0;

  const cards = [
    {
      label: 'Tổng tài khoản',
      value: thongKe.tong_tai_khoan,
      subText: 'Toàn hệ thống',
      valueColor: 'text-slate-900',
      iconBg: 'bg-slate-100 text-[#043947]',
      Icon: Users,
    },
    {
      label: 'Đang hoạt động',
      value: thongKe.dang_hoat_dong,
      subText: `${tyLeKhaDung}% khả dụng`,
      valueColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
      Icon: ShieldCheck,
    },
    {
      label: 'Tài khoản bị khóa',
      value: thongKe.bi_khoa,
      subText: thongKe.bi_khoa === 0 ? 'Không có cảnh báo' : 'Đang tạm khóa',
      valueColor: 'text-rose-600',
      iconBg: 'bg-rose-50 text-rose-500',
      Icon: Lock,
    },
    {
      label: 'Đăng nhập hôm nay',
      value: thongKe.dang_nhap_hom_nay,
      subText: 'Phiên hợp lệ',
      valueColor: 'text-slate-900',
      iconBg: 'bg-slate-100 text-[#043947]',
      Icon: TrendingUp,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((item) => {
        const IconComponent = item.Icon;
        return (
          <div
            key={item.label}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">{item.label}</span>
              <span
                className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
              >
                <IconComponent className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 sm:mt-4 flex items-baseline justify-between gap-2">
              <span className={`text-2xl sm:text-3xl font-bold tracking-tight ${item.valueColor}`}>
                {item.value}
              </span>
              <span className="truncate text-[11px] sm:text-xs text-slate-400">{item.subText}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}