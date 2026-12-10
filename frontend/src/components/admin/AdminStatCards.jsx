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
      valueColor: 'text-slate-900 dark:text-slate-100',
      iconBg: 'bg-slate-100 text-[#043947] dark:bg-slate-800 dark:text-teal-300',
      Icon: Users,
    },
    {
      label: 'Đang hoạt động',
      value: thongKe.dang_hoat_dong,
      subText: `${tyLeKhaDung}% khả dụng`,
      valueColor: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      Icon: ShieldCheck,
    },
    {
      label: 'Tài khoản bị khóa',
      value: thongKe.bi_khoa,
      subText: thongKe.bi_khoa === 0 ? 'Không có cảnh báo' : 'Đang tạm khóa',
      valueColor: 'text-rose-600 dark:text-rose-400',
      iconBg: 'bg-rose-50 text-rose-500 dark:bg-rose-950/60 dark:text-rose-400',
      Icon: Lock,
    },
    {
      label: 'Đăng nhập hôm nay',
      value: thongKe.dang_nhap_hom_nay,
      subText: 'Phiên hợp lệ',
      valueColor: 'text-slate-900 dark:text-slate-100',
      iconBg: 'bg-slate-100 text-[#043947] dark:bg-slate-800 dark:text-teal-300',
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
            className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">{item.label}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${item.iconBg}`}
              >
                <IconComponent className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2 sm:mt-4">
              <span className={`text-2xl font-bold tracking-tight sm:text-3xl ${item.valueColor}`}>
                {item.value}
              </span>
              <span className="truncate text-[11px] text-slate-400 dark:text-slate-500 sm:text-xs">{item.subText}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}