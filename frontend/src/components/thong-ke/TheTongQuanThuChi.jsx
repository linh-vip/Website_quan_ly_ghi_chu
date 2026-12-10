import { TrendingUp, TrendingDown, Wallet, FileText } from 'lucide-react';

const formatTien = (soTien = 0) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(soTien) || 0);


export function dinhDangTien(soTien = 0) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(soTien) || 0)) + ' ₫';
}

export default function TheTongQuanThuChi({ tongQuan }) {
  const { tong_thu = 0, tong_chi = 0, so_du = 0, so_ghi_chu = 0 } = tongQuan || {};

  const cacThe = [
    {
      tieuDe: 'Tổng thu',
      giaTri: formatTien(tong_thu),
      icon: TrendingUp,
      mauIcon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      mauChu: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      tieuDe: 'Tổng chi',
      giaTri: formatTien(tong_chi),
      icon: TrendingDown,
      mauIcon: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
      mauChu: 'text-rose-700 dark:text-rose-400',
    },
    {
      tieuDe: 'Số dư',
      giaTri: formatTien(so_du),
      icon: Wallet,
      mauIcon: 'bg-sky-50 text-[#043947] dark:bg-teal-950/60 dark:text-teal-300',
      mauChu: so_du >= 0 ? 'text-slate-900 dark:text-slate-100' : 'text-rose-700 dark:text-rose-400',
    },
    {
      tieuDe: 'Số ghi chú',
      giaTri: `${so_ghi_chu}`,
      icon: FileText,
      mauIcon: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      mauChu: 'text-slate-900 dark:text-slate-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cacThe.map((the) => {
        const Icon = the.icon;
        return (
          <div
            key={the.tieuDe}
            className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-5"
          >
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2 sm:block">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{the.tieuDe}</p>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:hidden ${the.mauIcon}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p
                className={`mt-1 truncate text-base font-bold tabular-nums sm:mt-1.5 sm:text-xl ${the.mauChu}`}
                title={the.giaTri}
              >
                {the.giaTri}
              </p>
            </div>
            <div
              className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:flex ${the.mauIcon}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
