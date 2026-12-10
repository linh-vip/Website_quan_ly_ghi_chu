export const BANG_MAU_THE_VAN_BAN = [
  {
    key: 'mac-dinh',
    ten: 'Mặc định',
    cham: 'bg-slate-200 border-slate-400 dark:bg-slate-700 dark:border-slate-500',
    nen: 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900',
  },
  {
    key: 'vang',
    ten: 'Vàng nhạt',
    cham: 'bg-amber-300 border-amber-500 dark:bg-amber-600 dark:border-amber-400',
    nen: 'border-amber-200/90 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/35',
  },
  {
    key: 'xanh-ngoc',
    ten: 'Xanh ngọc',
    cham: 'bg-teal-300 border-teal-500 dark:bg-teal-600 dark:border-teal-400',
    nen: 'border-teal-200/90 bg-teal-50/90 dark:border-teal-800/60 dark:bg-teal-950/35',
  },
  {
    key: 'xanh-duong',
    ten: 'Xanh dương',
    cham: 'bg-sky-300 border-sky-500 dark:bg-sky-600 dark:border-sky-400',
    nen: 'border-sky-200/90 bg-sky-50/90 dark:border-sky-800/60 dark:bg-sky-950/35',
  },
  {
    key: 'hong',
    ten: 'Hồng phấn',
    cham: 'bg-rose-300 border-rose-500 dark:bg-rose-600 dark:border-rose-400',
    nen: 'border-rose-200/90 bg-rose-50/90 dark:border-rose-800/60 dark:bg-rose-950/35',
  },
  {
    key: 'tim',
    ten: 'Tím lavender',
    cham: 'bg-violet-300 border-violet-500 dark:bg-violet-600 dark:border-violet-400',
    nen: 'border-violet-200/90 bg-violet-50/90 dark:border-violet-800/60 dark:bg-violet-950/35',
  },
];

const MAP_MAU_THE = Object.fromEntries(
  BANG_MAU_THE_VAN_BAN.map((item) => [item.key, item])
);

export function layStyleMauThe(mauSac = 'mac-dinh') {
  return MAP_MAU_THE[mauSac] || MAP_MAU_THE['mac-dinh'];
}
