import { Loader2 } from 'lucide-react';

export default function SectionLoader({ text = 'Đang tải dữ liệu...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-4 py-14 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
      <Loader2 className="h-7 w-7 animate-spin text-[#043947] dark:text-teal-400" />
      <p className="mt-2.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
        {text}
      </p>
    </div>
  );
}
